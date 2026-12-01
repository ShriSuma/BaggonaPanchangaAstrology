// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, cleanup, fireEvent } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import { calculateKundli } from "../core/KundliEngine";
import {
  buildBalaBhavishyaPayload,
  computeChildAgeMetrics,
  decodeBalaQuestToken,
  encodeBalaQuestToken,
  generateBalaQuest100DayIcs,
  type BalaLang
} from "../features/balaBhavishya/balaBhavishyaEngine";
import { BalaBhavishyaPdfTemplate } from "../components/balaBhavishya/BalaBhavishyaPdfTemplate";
import BalaQuestPortalPage from "../pages/BalaQuestPortalPage";
import { useAuthStore } from "../features/auth/authStore";

const { mockSynthesizePlay, mockStopClonedAudio } = vi.hoisted(() => ({
  mockSynthesizePlay: vi.fn(
    async (_text: string, _lang: string, _vid?: string, _onEnd?: () => void, onStart?: () => void) => {
      onStart?.();
      return () => {};
    }
  ),
  mockStopClonedAudio: vi.fn()
}));

vi.mock("../features/audio/aiVoiceCloneEngine", () => ({
  synthesizeAndPlayClonedVoice: mockSynthesizePlay,
  stopClonedAudio: mockStopClonedAudio
}));

function ymdMonthsAgo(monthsAgo: number, ref: Date = new Date()): string {
  const dt = new Date(Date.UTC(ref.getFullYear(), ref.getMonth() - monthsAgo, Math.min(28, ref.getDate())));
  return dt.toISOString().slice(0, 10);
}

describe("Baggona Child & Youth Future + 100-Day Quest Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("classifies all developmental brackets accurately from 1 month to 20 years and adapts advice", () => {
    const refDate = new Date(2026, 5, 15);
    const dobInfant = ymdMonthsAgo(5, refDate);
    const dobToddler = ymdMonthsAgo(24, refDate);
    const dobPreschool = ymdMonthsAgo(48, refDate);
    const dobExplorer = ymdMonthsAgo(96, refDate);
    const dobWarrior = ymdMonthsAgo(156, refDate);
    const dobYogi = ymdMonthsAgo(216, refDate);
    const dobSeniorYouth = ymdMonthsAgo(320, refDate);

    expect(computeChildAgeMetrics(dobInfant, "en", refDate).bracket).toBe("infant_1_12m");
    expect(computeChildAgeMetrics(dobToddler, "en", refDate).bracket).toBe("toddler_1_3y");
    expect(computeChildAgeMetrics(dobPreschool, "en", refDate).bracket).toBe("preschool_3_5y");
    expect(computeChildAgeMetrics(dobExplorer, "en", refDate).bracket).toBe("explorer_6_10y");
    expect(computeChildAgeMetrics(dobWarrior, "en", refDate).bracket).toBe("warrior_11_15y");
    expect(computeChildAgeMetrics(dobYogi, "en", refDate).bracket).toBe("yogi_16_20y");
    expect(computeChildAgeMetrics(dobSeniorYouth, "en", refDate).bracket).toBe("mentor_20_plus");

    // Verify authentic age-specific content isolation (young child never receives adult spouse/office advice)
    const infantPayload = buildBalaBhavishyaPayload({
      input: {
        name: "Riyan",
        birthDate: dobInfant,
        birthTime: "07:15",
        latitude: 14.5479,
        longitude: 74.3188,
        gender: "Male"
      },
      lang: "en"
    });
    const combinedInfantText = infantPayload.chapters.flatMap((c) => [...c.paragraphs, ...c.actionPoints]).join(" ");
    expect(combinedInfantText.toLowerCase()).toContain("oil massage");
    expect(combinedInfantText.toLowerCase()).not.toContain("jee/neet");
    expect(combinedInfantText.toLowerCase()).not.toContain("spouse");

    // Verify teenager gets Reels/Shorts dopamine shield and 25-min timer
    const teenPayload = buildBalaBhavishyaPayload({
      input: {
        name: "Ananya",
        birthDate: ymdMonthsAgo(156),
        birthTime: "10:10",
        latitude: 12.9716,
        longitude: 77.5946,
        gender: "Female"
      },
      lang: "en"
    });
    expect(teenPayload.ageSpec.focusTimerMins).toBe(25);
    expect(teenPayload.chapters.some((c) => c.summaryHighlight.includes("Reels") || c.paragraphs.join(" ").includes("Reels"))).toBe(true);
  });

  it("supports all 7 languages cleanly and generates 100 deterministic daily quest entries", () => {
    const langs: BalaLang[] = ["kn", "hi", "mr", "te", "ta", "ml", "en"];
    const dob4y = ymdMonthsAgo(48);
    const kundli = calculateKundli({
      name: "Kavya",
      birthDate: dob4y,
      birthTime: "09:20",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Female"
    });

    for (const lang of langs) {
      const payload = buildBalaBhavishyaPayload({
        kundli,
        input: {
          name: "Kavya",
          birthDate: dob4y,
          birthTime: "09:20",
          latitude: 14.5479,
          longitude: 74.3188,
          gender: "Female"
        },
        lang
      });

      expect(payload.chapters.length).toBe(7);
      expect(payload.fiveYearMilestones.length).toBe(5);
      expect(payload.questDays.length).toBe(100);
      expect(payload.questDays[0]!.missions.length).toBe(3);
      expect(payload.questDays[99]!.badgeReward).toBeTruthy();
      expect(payload.questDays[0]!.ttsSpeakText.length).toBeGreaterThan(15);
    }
  });

  it("enforces UTF-8 token round-trip and baggona-qr-code-guard ASCII <600 chars limits", () => {
    const dob8y = ymdMonthsAgo(96);
    const longUnicodeChildName = "ಶ್ರೀ ಕೃಷ್ಣ ಆರಾಧ್ಯ ಗೌಡ";
    const seed = {
      n: longUnicodeChildName,
      d: dob8y,
      t: "06:45",
      g: "M" as const,
      l: "kn" as const,
      lt: 14.55,
      lg: 74.32,
      p: "ಗೋಕರ್ಣ",
      pr: "Shreeram Pandit",
      pp: "9972339362",
      sd: "2026-06-01"
    };

    const token = encodeBalaQuestToken(seed);
    expect(token.startsWith("bgn_bq_")).toBe(true);
    expect(/^[\x20-\x7E]+$/.test(token)).toBe(true);

    const decoded = decodeBalaQuestToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded!.n).toBe(longUnicodeChildName);
    expect(decoded!.d).toBe(dob8y);

    const payload = buildBalaBhavishyaPayload({
      input: {
        name: longUnicodeChildName,
        birthDate: dob8y,
        birthTime: "06:45",
        latitude: 14.55,
        longitude: 74.32,
        gender: "Male"
      },
      lang: "kn"
    });

    // Strict ASCII & < 600 chars QR URL checks
    expect(payload.portalUrl).toContain("/bala-quest?cq=bgn_bq_");
    expect(/^[\x20-\x7E]+$/.test(payload.portalUrl)).toBe(true);
    expect(payload.portalUrl.length).toBeLessThan(400);

    expect(/^[\x20-\x7E]+$/.test(payload.googleCalQrUrl)).toBe(true);
    expect(payload.googleCalQrUrl.length).toBeLessThan(600);
    expect(payload.googleCalQrUrl).toContain("RRULE%3AFREQ%3DDAILY%3BCOUNT%3D100");

    // 100-Day .ics calendar check
    const ics = generateBalaQuest100DayIcs(payload);
    const veventMatches = ics.match(/BEGIN:VEVENT/g) || [];
    expect(veventMatches.length).toBe(100);
    expect(ics).toContain("Day 1/100:");
    expect(ics).toContain("Day 100/100:");
  });

  it("passes strict PDF layout guard on BalaBhavishyaPdfTemplate (900px, zero table, zero responsive/tracking)", () => {
    const dob7y = ymdMonthsAgo(84);
    const payload = buildBalaBhavishyaPayload({
      input: {
        name: "Aarav Sharma",
        birthDate: dob7y,
        birthTime: "08:30",
        latitude: 14.5479,
        longitude: 74.3188,
        gender: "Male"
      },
      lang: "kn"
    });

    const { container } = render(
      <BalaBhavishyaPdfTemplate
        data={payload}
        portalQrDataUrl="data:image/png;base64,iVBORw0KGgo="
        calendarQrDataUrl="data:image/png;base64,iVBORw0KGgo="
      />
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("900px");
    expect(container.querySelectorAll("table").length).toBe(0);
    expect(container.querySelectorAll(".pdf-section").length).toBeGreaterThanOrEqual(4);
    expect(container.textContent).toContain(payload.childName);
    expect(container.textContent).toContain("ಶ್ರೀರಾಮ್ ಪಂಡಿತ್");
    expect(container.textContent).toContain(payload.portalUrl);

    // English mode preserves "Shreeram Pandit"
    const enPayload = buildBalaBhavishyaPayload({
      input: {
        name: "Aarav Sharma",
        birthDate: dob7y,
        birthTime: "08:30",
        latitude: 14.5479,
        longitude: 74.3188,
        gender: "Male"
      },
      lang: "en"
    });
    expect(enPayload.panditName).toBe("Shreeram Pandit");

    // Static check on source file for banned PDF classes
    const tplPath = path.resolve(
      process.cwd(),
      "src/components/balaBhavishya/BalaBhavishyaPdfTemplate.tsx"
    );
    const src = fs.readFileSync(tplPath, "utf8");
    expect(src).not.toMatch(/<table|<thead|<tbody|<tr|<td/);
    expect(src).not.toMatch(/\b(sm|md|lg|xl|2xl):/);
    expect(src).not.toContain("-skew-x-12");
    expect(src).not.toContain("text-justify");
    expect(src).not.toMatch(/tracking-(wide|wider|widest)/);
  });

  it("renders interactive 100-Day Gamified Portal, increments XP on mission click & triggers TTS Voice", async () => {
    const dob9y = ymdMonthsAgo(108);
    const seedToken = encodeBalaQuestToken({
      n: "Vihaan",
      d: dob9y,
      t: "07:45",
      g: "M",
      l: "en",
      lt: 14.55,
      lg: 74.32,
      p: "Gokarna",
      pr: "Shreeram Pandit",
      pp: "9972339362",
      sd: "2026-06-01"
    });

    window.history.replaceState({}, "", `/bala-quest?cq=${seedToken}`);

    const { getByText } = render(<BalaQuestPortalPage />);

    expect(getByText("Vihaan")).toBeTruthy();
    expect(getByText(/⭐ 0/)).toBeTruthy();

    // Tap Play Voice Audio Mantra button
    const playBtn = getByText(/Listen Today's Mantra/i);
    fireEvent.click(playBtn);
    expect(mockSynthesizePlay).toHaveBeenCalledTimes(1);

    // Complete Quest 1 (+20 XP) -> verifies live gamified XP increment!
    const quest1 = getByText(/Listen & Chant Today's Power Verse/i);
    fireEvent.click(quest1);
    expect(getByText(/⭐ 20/)).toBeTruthy();

    // Complete Quest 2 (+35 XP) & Quest 3 (+25 XP) -> Day 1 Complete toast + Badge Reward!
    const quest2 = getByText(/Reels-Free Focus Boss Quest/i);
    const quest3 = getByText(/Element Real-World Quest/i);
    fireEvent.click(quest2);
    fireEvent.click(quest3);

    expect(getByText(/⭐ 80/)).toBeTruthy();
    expect(getByText(/Today's Quest Completed/i)).toBeTruthy();

    // Tap Family Co-Op Pact (+20 XP) -> 100 XP!
    const coopBtn = getByText(/Family Co-Op Pact/i);
    fireEvent.click(coopBtn);
    expect(getByText(/⭐ 100/)).toBeTruthy();
  });

  it("enforces strict external-link auth isolation and clickable jsPDF hyperlinks", () => {
    const dob14y = ymdMonthsAgo(168);
    const seedToken = encodeBalaQuestToken({
      n: "Meera",
      d: dob14y,
      t: "06:15",
      g: "F",
      l: "en",
      lt: 14.55,
      lg: 74.32,
      p: "Gokarna",
      pr: "Shreeram Pandit",
      pp: "9972339362",
      sd: "2026-06-01"
    });

    // Simulate unauthenticated guest opening external link
    useAuthStore.setState({ isAuthenticated: false, currentUser: null });
    window.history.replaceState({}, "", `/bala-quest?cq=${seedToken}`);

    const { queryByText, getByText, container } = render(<BalaQuestPortalPage />);

    // Must lock away free calculator DOB toggle and show locked badge
    expect(queryByText(/✏️ DOB/)).toBeNull();
    expect(getByText(/Private Child Quest Portal \(Locked to This Kundli\)/i)).toBeTruthy();

    // Zero internal navigation links to other app routes
    const internalLinks = Array.from(container.querySelectorAll("a[href]")).filter((a) => {
      const href = a.getAttribute("href") || "";
      return href.startsWith("/") && !href.startsWith("/bala-quest");
    });
    expect(internalLinks.length).toBe(0);

    // Restore auth state for test isolation
    useAuthStore.setState({ isAuthenticated: true, currentUser: "test" });

    // Static check confirming App.tsx enforces external child lock & Service adds real pdf.link hotspots
    const appSrc = fs.readFileSync(path.resolve(process.cwd(), "src/App.tsx"), "utf8");
    expect(appSrc).toContain("isExternallyLockedToChildQuest");
    expect(appSrc).toContain("if (!isAuthenticated && isExternallyLockedToChildQuest && !isBalaQuestRoute)");
    expect(appSrc).toContain("if (!isAuthenticated && !hasValidBalaToken)");

    const svcSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/features/balaBhavishya/balaBhavishyaService.ts"),
      "utf8"
    );
    expect(svcSrc).toContain("pdf as any).link");
  });
});
