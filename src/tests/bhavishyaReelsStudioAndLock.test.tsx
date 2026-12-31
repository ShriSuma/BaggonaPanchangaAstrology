import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import {
  ALL_REELS_LANGS,
  BIRTH_TIME_BANDS,
  buildBhavishyaReelsUrl,
  decodeBhavishyaReelsToken,
  encodeBhavishyaReelsToken,
  extractReelsTokenFromUrl,
  resolveEffectiveBirthTime,
  type BhavishyaReelsSeed
} from "../features/bhavishyaAudioStory/bhavishyaReelsToken";
import {
  buildBhavishyaStoryDeck,
  localizeStoryDeckIfNeeded
} from "../features/bhavishyaAudioStory/bhavishyaStoryAdapter";
import { STORY_UI_LOCALE } from "../features/bhavishyaAudioStory/bhavishyaStoryLocale";
import { ReelsWarpIntro3D } from "../features/bhavishyaAudioStory/ReelsWarpIntro3D";
import { BhavishyaAudioStoryPlayer } from "../features/bhavishyaAudioStory/BhavishyaAudioStoryPlayer";
import type { BhavishyaV1Payload } from "../features/premiumPdf/bhavishyaV1Service";

const SAMPLE_PAYLOAD: BhavishyaV1Payload = {
  ageYears: 34,
  predictions: [],
  deepInsights: {},
  translations: {
    title: "Divya Bhavishya V1",
    subtitle: "Gokarna",
    nameLabel: "Name",
    nameValue: "Vinayak",
    dobLabel: "DOB",
    dobValue: "16 Sep 1991",
    lagnaLabel: "Lagna",
    moonLabel: "Moon",
    nakshatraLabel: "Nakshatra",
    eraLabel: "Era",
    dashaLabel: "Dasha",
    bhuktiLabel: "Bhukti",
    lagnaValue: "Libra",
    moonValue: "Sagittarius",
    nakshatraValue: "Moola",
    dashaPlanetValue: "Moon",
    bhuktiPlanetValue: "Jupiter",
    characteristicsTitle: "Personality",
    darkSecretTitle: "Inner Truth",
    ashirvadaTitle: "Blessing",
    ashirvadaValue: "May Sri Mahabaleshwar bless you.",
    yogasTitle: "Yogas",
    doshasTitle: "Doshas",
    remedyTitle: "Remedy",
    timelineTitle: "Timeline",
    gocharaTitle: "Gochara",
    summaryTitle: "Summary",
    footer: "Baggona"
  },
  premiumData: {
    yogas: [{ name: "Shasha Yoga", impact: "Strong 4th house stability." }],
    doshas: [{ name: "Mangal Dosha", impact: "Channel energy calmly.", remedy: "Tuesday focus." }],
    summary: [{ impact: "Balanced growth ahead." }]
  }
};

describe("Bhavishya Reels Token, Optional Time, 3D Warp Intro & Public Lock", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("round-trips UTF-8 Kannada name, optional time band, and locked Voice ID via URL token", () => {
    const seed: BhavishyaReelsSeed = {
      name: "ವಿನಾಯಕ್",
      dob: "1991-09-16",
      timeHm: "09:00",
      timePrecision: "morning",
      gender: "M",
      lang: "kn",
      lat: 14.5479,
      lng: 74.3188,
      place: "Gokarna",
      voiceId: "voice_acharya_gokarna"
    };

    const tok = encodeBhavishyaReelsToken(seed);
    expect(tok.startsWith("bgn_rl_")).toBe(true);

    const url = buildBhavishyaReelsUrl(seed, "https://baggonapanchanga.com");
    const parsedUrl = new URL(url);
    const extracted = extractReelsTokenFromUrl({
      pathname: parsedUrl.pathname,
      search: parsedUrl.search,
      hash: parsedUrl.hash
    });
    expect(extracted).toBe(tok);

    const decoded = decodeBhavishyaReelsToken(tok);
    expect(decoded).not.toBeNull();
    expect(decoded?.name).toBe("ವಿನಾಯಕ್");
    expect(decoded?.timePrecision).toBe("morning");
    expect(decoded?.timeHm).toBe("09:00");
    expect(decoded?.voiceId).toBe("voice_acharya_gokarna");
    expect(decoded?.lang).toBe("kn");
  });

  it("resolves exact time vs morning/afternoon/evening/night/date_only honestly", () => {
    expect(resolveEffectiveBirthTime("exact", "08:55")).toEqual({ timeHm: "08:55", isApproximate: false });
    expect(resolveEffectiveBirthTime("morning")).toEqual({ timeHm: "09:00", isApproximate: true });
    expect(resolveEffectiveBirthTime("afternoon")).toEqual({ timeHm: "14:00", isApproximate: true });
    expect(resolveEffectiveBirthTime("evening")).toEqual({ timeHm: "18:30", isApproximate: true });
    expect(resolveEffectiveBirthTime("night")).toEqual({ timeHm: "23:00", isApproximate: true });
    expect(resolveEffectiveBirthTime("date_only")).toEqual({ timeHm: "12:00", isApproximate: true });
    expect(decodeBhavishyaReelsToken("invalid")).toBeNull();
  });

  it("displays Janma Patrika with Approx badge and Start Reels button after warp intro", () => {
    const onStart = vi.fn();
    render(
      <ReelsWarpIntro3D
        devoteeName="Vinayak"
        dobFormatted="16 Sep 1991"
        timeLabel="~Morning (6–12)"
        isApproximateTime
        place="Gokarna"
        lagna="Libra"
        moonRashi="Sagittarius"
        nakshatra="Moola"
        pada={2}
        runningDasha="Moon"
        language="en"
        isPayloadReady
        onStartReels={onStart}
      />
    );

    fireEvent.click(screen.getByText(/Skip/i));
    expect(screen.getByTestId("reels-patrika-card").textContent).toContain("Approx / Chandra Chart");
    expect(screen.getByTestId("reels-patrika-card").textContent).toContain("Lagna (~)");
    fireEvent.click(screen.getByTestId("start-bhavishya-reels-btn"));
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it("hides Voice Studio, Voice Switcher, Close, and PDF buttons in locked public standalone mode", () => {
    render(
      <BhavishyaAudioStoryPlayer
        isOpen
        payload={SAMPLE_PAYLOAD}
        language="en"
        initialVoiceId="voice_sriram_pandit"
        isPublicStandalone
        onClose={() => {}}
        onDownloadPdf={() => {}}
      />
    );

    const player = screen.getByTestId("bhavishya-audio-story-player");
    expect(player).toBeInTheDocument();
    // Portaled directly under document.body with m-0 h-[100dvh] z-[99999] so header menu never shows above Reels!
    expect(player.parentElement).toBe(document.body);
    expect(player.className).toContain("z-[99999]");
    expect(player.className).toContain("h-[100dvh]");
    expect(player.className).toContain("m-0");
    expect(screen.getByTestId("reels-scroll-feed")).toBeInTheDocument();
    expect(screen.queryByTestId("close-audio-story-btn")).not.toBeInTheDocument();

    // Open options drawer and verify internal controls remain completely hidden
    fireEvent.click(screen.getByTestId("reels-options-btn"));
    expect(screen.queryByTestId("story-voice-select")).not.toBeInTheDocument();
    expect(screen.queryByText(/Voice Studio/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/V1 PDF/i)).not.toBeInTheDocument();
  });

  it("supports all 7 languages across tokens, time bands, locale labels, and ml/mr translation bridge", async () => {
    expect(ALL_REELS_LANGS.map((l) => l.code)).toEqual(["kn", "hi", "te", "ta", "ml", "mr", "en"]);
    for (const { code } of ALL_REELS_LANGS) {
      expect(STORY_UI_LOCALE[code].playBtn.length).toBeGreaterThan(0);
      for (const band of BIRTH_TIME_BANDS) {
        expect(band.labels[code].length).toBeGreaterThan(0);
        expect(band.accuracyNote[code].length).toBeGreaterThan(0);
      }
      const tok = encodeBhavishyaReelsToken({
        name: "Devotee",
        dob: "1991-09-16",
        timeHm: "09:00",
        timePrecision: "morning",
        gender: "M",
        lang: code,
        lat: 14.55,
        lng: 74.32,
        place: "Gokarna",
        voiceId: "voice_sriram_pandit"
      });
      expect(decodeBhavishyaReelsToken(tok)?.lang).toBe(code);
    }

    const enDeck = buildBhavishyaStoryDeck(SAMPLE_PAYLOAD, "en");
    const mlDeck = await localizeStoryDeckIfNeeded(enDeck, "ml", async (txt, tgt) => `[${tgt}] ${txt}`);
    expect(mlDeck.language).toBe("ml");
    expect(mlDeck.cards[0]!.heading.startsWith("[ml]")).toBe(true);
  });

  it("localizes Panchabhuta elemental bars purely in Kannada and opens full-height chapter sheet", () => {
    const knPayload: BhavishyaV1Payload = {
      ...SAMPLE_PAYLOAD,
      premiumData: {
        ...SAMPLE_PAYLOAD.premiumData,
        soulMirror: {
          elemental: {
            firePercent: 30,
            earthPercent: 25,
            airPercent: 25,
            waterPercent: 20,
            dominantElementKey: "Agni",
            dominantElementName: "ಅಗ್ನಿ",
            dominantElementTrait: "ತೇಜಸ್ಸು",
            shieldGraha: "Saturn",
            shieldGrahaName: "ಶನಿ",
            shieldGrahaWhy: "ಯೋಗಕಾರಕ",
            moonPaksha: "ಶುಕ್ಲ",
            moonVitalityTrait: "ಸ್ಥಿರ"
          },
          truth1Title: "ಸತ್ಯ ೧",
          truth1Text: "ನಿಮ್ಮ ಮನೋಬಲ ಉತ್ತಮವಾಗಿದೆ.",
          truth2Title: "ಸತ್ಯ ೨",
          truth2Text: "ವೃತ್ತಿ ಕ್ಷೇತ್ರದಲ್ಲಿ ಸ್ಥಿರತೆ ಇದೆ.",
          truth3Title: "ಸತ್ಯ ೩",
          truth3Text: "ಕುಟುಂಬದ ಬೆಂಬಲ ದೊರೆಯುತ್ತದೆ."
        }
      }
    };

    const knDeck = buildBhavishyaStoryDeck(knPayload, "kn");
    const sm = knDeck.cards.find((c) => c.id === "soul_mirror")!;
    expect(sm.metricBars?.map((b) => b.label)).toEqual(["ಅಗ್ನಿ", "ಪೃಥ್ವಿ", "ವಾಯು", "ಜಲ"]);
    expect(sm.badges?.[0]?.label).toBe("ರಕ್ಷಾ ಗ್ರಹ");

    // Verify crisp personalized 1-line hook headlines never duplicate the chapter eyebrow
    for (const c of knDeck.cards) {
      if (["intro", "soul_mirror", "summary", "ashirvada"].includes(c.id)) {
        expect(c.heading).not.toBe(c.chapterTitle);
      }
    }

    render(
      <BhavishyaAudioStoryPlayer
        isOpen
        payload={knPayload}
        language="kn"
        onClose={() => {}}
      />
    );

    expect(screen.getAllByText(STORY_UI_LOCALE.kn.readMoreHint).length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByTestId("read-full-chapter-cta")[0]!);
    const sheet = screen.getByTestId("read-full-chapter-sheet");
    expect(sheet.className).toContain("h-full");
    expect(sheet.className).not.toContain("max-h-[78%]");

    // Sticky bottom Close button always reachable without scrolling back up
    const bottomClose = screen.getByTestId("sticky-bottom-close-read-full-btn");
    expect(bottomClose).toBeInTheDocument();
    fireEvent.click(bottomClose);
    // Motion AnimatePresence marks the exiting sheet inert immediately while sliding out
    expect(screen.getByTestId("read-full-chapter-sheet")).toHaveAttribute("inert");
  });
});
