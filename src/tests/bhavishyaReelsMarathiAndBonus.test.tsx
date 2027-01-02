import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import {
  deriveStableReelId,
  decodeBhavishyaReelsToken,
  encodeBhavishyaReelsToken,
  generateReelId,
  type BhavishyaReelsSeed
} from "../features/bhavishyaAudioStory/bhavishyaReelsToken";
import {
  REELS_EXTRA_I18N,
  localizeBadgesDeterministic,
  localizeDashaBalanceLabel,
  localizeDobDisplay,
  localizeNakshatraLabel,
  localizePlanetLabel,
  localizeProperNameForReels,
  localizeRashiLabel,
  needsTranslationInTargetLang,
  scrubLeakedAstroTermsForLang
} from "../features/bhavishyaAudioStory/reelsLocalization";
import {
  buildBhavishyaStoryDeck,
  localizeStoryDeckIfNeeded
} from "../features/bhavishyaAudioStory/bhavishyaStoryAdapter";
import {
  DEFAULT_MASTER_CLOUD_VOICE,
  INBUILT_INDIC_PARLER_VOICE,
  fetchInbuiltIndicTtsAudio,
  getLocalCloudVoiceProfiles,
  resolveStudioVoiceIdForLang
} from "../features/audio/priestVoiceCloudService";
import {
  MAX_REELS_BONUS_QUESTIONS,
  checkCanAskReelsBonusQuestion,
  commitReelsBonusAnswer,
  getReelsBonusState
} from "../features/bhavishyaAudioStory/reelsBonusDbService";
import { generateReelsBonusAnswer } from "../features/bhavishyaAudioStory/reelsBonusEngine";
import { ReelsBonusModal } from "../features/bhavishyaAudioStory/ReelsBonusModal";
import { ReelsWarpIntro3D } from "../features/bhavishyaAudioStory/ReelsWarpIntro3D";
import BhavishyaReelsStudioPage from "../pages/BhavishyaReelsStudioPage";
import type { BhavishyaV1Payload } from "../features/premiumPdf/bhavishyaV1Service";

// Ensure Firestore calls cleanly exercise local fallback during isolated unit tests
vi.mock("../services/firebase", () => ({
  app: {},
  firestore: null
}));

const SAMPLE_EN_PAYLOAD: BhavishyaV1Payload = {
  ageYears: 34,
  predictions: [],
  deepInsights: {},
  translations: {
    title: "Divya Bhavishya V1",
    subtitle: "Gokarna",
    nameLabel: "Name",
    nameValue: "Vinayak Kulkarni",
    dobLabel: "DOB",
    dobValue: "1991-09-16",
    lagnaLabel: "Lagna",
    moonLabel: "Moon",
    nakshatraLabel: "Nakshatra",
    eraLabel: "Era",
    dashaLabel: "Dasha",
    bhuktiLabel: "Bhukti",
    dashaBalanceLabel: "Balance",
    dashaBalanceValue: "Moon Dasha Balance: 4Y 2M 10D",
    lagnaValue: "Libra",
    moonValue: "Sagittarius",
    nakshatraValue: "Moola (2)",
    dashaPlanetValue: "Moon",
    bhuktiPlanetValue: "Jupiter",
    characteristicsTitle: "Personality",
    darkSecretTitle: "Inner Truth",
    ashirvadaTitle: "Blessing",
    ashirvadaValue: "May Sri Mahabaleshwar bless you with peace and success.",
    yogasTitle: "Yogas",
    doshasTitle: "Doshas",
    remedyTitle: "Remedy",
    timelineTitle: "Timeline",
    gocharaTitle: "Gochara",
    summaryTitle: "Summary",
    footer: "Baggona Panchanga"
  },
  premiumData: {
    yogas: [{ name: "Shasha Yoga", impact: "Strong career stability and disciplined growth." }],
    doshas: [{ name: "Mangal Dosha", impact: "Channel energy calmly.", remedy: "Offer morning prayers." }],
    summary: [{ impact: "Balanced growth and steady clarity ahead." }]
  }
};

describe("Bhavishya Reels — Marathi Full Localization, Inbuilt Voice & 2-Question Bonus", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("checks script first and converts Devotee Name, Priest Name, and Place cleanly into Marathi", () => {
    // English -> Marathi Devanagari
    const devMr = localizeProperNameForReels("Vinayak Kulkarni", "mr", "devotee");
    expect(/[\u0900-\u097F]/.test(devMr)).toBe(true);
    expect(/[A-Za-z]/.test(devMr)).toBe(false);
    expect(devMr).toBe("विनायक कुलकर्णी");

    // Already Marathi -> preserved verbatim
    expect(localizeProperNameForReels("अमित देशमुख", "mr", "devotee")).toBe("अमित देशमुख");
    expect(localizeProperNameForReels("आचार्य जोशी", "mr", "priest")).toBe("आचार्य जोशी");

    // Default priest name in Marathi
    expect(localizeProperNameForReels("Shreeram Pandit", "mr", "priest")).toBe("श्रीराम पंडित");
    expect(localizeProperNameForReels("ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (Shreeram Pandit)", "mr", "priest")).toBe("श्रीराम पंडित");

    // Places in Marathi
    expect(localizeProperNameForReels("Pune", "mr", "place")).toBe("पुणे");
    expect(localizeProperNameForReels("Gokarna", "mr", "place")).toBe("गोकर्ण");
  });

  it("deterministically localizes Lagna, Rashi, Nakshatra, Planets, DOB, Balance & Badges in Marathi with zero English leaks", () => {
    expect(localizeRashiLabel("Libra", "mr")).toBe("तूळ");
    expect(localizeRashiLabel("Sagittarius", "mr")).toBe("धनु");
    expect(localizeNakshatraLabel("Moola (2)", "mr")).toContain("मूळ");
    expect(localizeNakshatraLabel("Moola (2)", "mr")).toContain("२");
    expect(localizePlanetLabel("Jupiter", "mr")).toBe("गुरु");
    expect(localizePlanetLabel("Saturn", "mr")).toBe("शनि");
    expect(localizeDobDisplay("1991-09-16", "mr")).toBe("१६ सप्टेंबर १९९१");
    expect(localizeDashaBalanceLabel("Moon Dasha Balance: 4Y 2M 10D", "mr")).toBe("चंद्र दशा शिल्लक: ४ वर्षे, २ महिने, १० दिवस");

    const badges = localizeBadgesDeterministic(
      [
        { label: "Lagna", value: "Libra", tone: "gold" },
        { label: "Moon", value: "Sagittarius", tone: "gold" },
        { label: "Nakshatra", value: "Moola (2)", tone: "amber" },
        { label: "Dasha", value: "Moon", tone: "emerald" }
      ],
      "mr"
    );
    expect(badges?.map((b) => `${b.label}:${b.value}`)).toEqual([
      "लग्न:तूळ",
      "रास:धनु",
      "नक्षत्र:मूळ (२)",
      "दशा:चंद्र"
    ]);
  });

  it("renders ReelsWarpIntro3D Patrika card completely in Marathi even if English values are passed", () => {
    vi.useFakeTimers();
    render(
      <ReelsWarpIntro3D
        devoteeName="Vinayak Kulkarni"
        priestName="Shreeram Pandit"
        dobFormatted="1991-09-16"
        timeLabel="09:00"
        place="Pune"
        lagna="Libra"
        moonRashi="Sagittarius"
        nakshatra="Moola"
        pada={2}
        runningDasha="Jupiter"
        language="mr"
        isPayloadReady
        onStartReels={() => {}}
      />
    );
    fireEvent.click(screen.getByText(/वगळा/));
    const cardText = screen.getByTestId("reels-patrika-card").textContent || "";
    expect(cardText).toContain("विनायक कुलकर्णी");
    expect(cardText).toContain("श्रीराम पंडित");
    expect(cardText).toContain("पुणे");
    expect(cardText).toContain("१६ सप्टेंबर १९९१");
    expect(cardText).toContain("तूळ");
    expect(cardText).toContain("धनु");
    expect(cardText).toContain("मूळ");
    expect(cardText).toContain("गुरु");
    expect(cardText).not.toContain("Libra");
    expect(cardText).not.toContain("Sagittarius");
    expect(cardText).not.toContain("Jupiter");
    vi.useRealTimers();
  });

  it("falls back to pure Marathi offline chapter narration (zero English leaks!) when translation APIs fail", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const deck = buildBhavishyaStoryDeck(SAMPLE_EN_PAYLOAD, "mr", "Shreeram Pandit");
    const localized = await localizeStoryDeckIfNeeded(deck, "mr");

    expect(localized.language).toBe("mr");
    expect(localized.devoteeName).toBe("विनायक कुलकर्णी");
    expect(localized.priestName).toBe("श्रीराम पंडित");
    for (const card of localized.cards) {
      expect(needsTranslationInTargetLang(card.heading, "mr")).toBe(false);
      for (const s of card.sentences) {
        expect(needsTranslationInTargetLang(s.text, "mr")).toBe(false);
      }
    }
    vi.unstubAllGlobals();
  });

  it("batch-translates story deck via /api/translate for Marathi when available", async () => {
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body || "{}")) as { texts?: string[]; target?: string };
      expect(body.target).toBe("mr");
      const out = (body.texts || []).map((t) => `मराठी ${t.replace(/[A-Za-z0-9]/g, "").trim() || "मजकूर"}`);
      return {
        ok: true,
        json: async () => ({ translations: out })
      };
    });
    vi.stubGlobal("fetch", fetchMock);

    const deck = buildBhavishyaStoryDeck(SAMPLE_EN_PAYLOAD, "mr", "Shreeram Pandit");
    const localized = await localizeStoryDeckIfNeeded(deck, "mr");

    expect(fetchMock).toHaveBeenCalled();
    // Intro heading is already deterministically pure Marathi ("तूळ • चंद्र मार्ग"),
    // while English Yoga prose is batch-translated via /api/translate!
    expect(localized.cards[0]!.heading).toBe("तूळ • चंद्र मार्ग");
    const yogaCard = localized.cards.find((c) => c.id === "yoga_0")!;
    expect(yogaCard.heading).toContain("मराठी");
    vi.unstubAllGlobals();
  });

  it("routes Marathi seamlessly to live voice_marathi_male (even from legacy inbuilt ID) and exposes /api/indic-tts fallback", async () => {
    const profiles = getLocalCloudVoiceProfiles();
    expect(profiles.some((p) => p.voiceId === INBUILT_INDIC_PARLER_VOICE.voiceId)).toBe(true);
    expect(INBUILT_INDIC_PARLER_VOICE.cloneBackend).toBe("indic_parler");
    // Both default master voice & legacy inbuilt voice route Marathi to live `voice_marathi_male`!
    expect(resolveStudioVoiceIdForLang(DEFAULT_MASTER_CLOUD_VOICE, "mr")).toBe("voice_marathi_male");
    expect(resolveStudioVoiceIdForLang(INBUILT_INDIC_PARLER_VOICE, "mr")).toBe("voice_marathi_male");
    // Custom recorded Marathi priest voice stays untouched
    expect(
      resolveStudioVoiceIdForLang(
        { ...DEFAULT_MASTER_CLOUD_VOICE, voiceId: "voice_custom_pune" },
        "mr"
      )
    ).toBe("voice_custom_pune");
    // Stray English astrology words inside rich Marathi sentences are scrubbed cleanly
    const scrubbed = scrubLeakedAstroTermsForLang(
      "तुमच्या कुंडलीत Saturn आणि Jupiter मुळे Libra लग्न बळकट आहे.",
      "mr"
    );
    expect(scrubbed).toBe("तुमच्या कुंडलीत शनि आणि गुरु मुळे तूळ लग्न बळकट आहे.");
    expect(needsTranslationInTargetLang(scrubbed, "mr")).toBe(false);

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ audioUrl: "data:audio/mpeg;base64,//mock" })
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchInbuiltIndicTtsAudio("नमस्ते विनायक, तुमची पत्रिका शुभ आहे.", "mr");
    expect(res.backendUsed).toBe("indic_parler");
    expect(res.voiceIdUsed).toBe(INBUILT_INDIC_PARLER_VOICE.voiceId);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/indic-tts"),
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining('"lang":"mr"')
      })
    );
    vi.unstubAllGlobals();
  });

  it("round-trips unique reelId and Marathi priestName inside token and derives deterministic legacy IDs", () => {
    const reelId = generateReelId();
    const seed: BhavishyaReelsSeed = {
      reelId,
      name: "विनायक कुलकर्णी",
      priestName: "श्रीराम पंडित",
      dob: "1991-09-16",
      timeHm: "09:00",
      timePrecision: "exact",
      gender: "M",
      lang: "mr",
      lat: 18.5204,
      lng: 73.8567,
      place: "पुणे",
      voiceId: INBUILT_INDIC_PARLER_VOICE.voiceId
    };
    const tok = encodeBhavishyaReelsToken(seed);
    const decoded = decodeBhavishyaReelsToken(tok);
    expect(decoded?.reelId).toBe(reelId);
    expect(decoded?.priestName).toBe("श्रीराम पंडित");
    expect(decoded?.name).toBe("विनायक कुलकर्णी");
    expect(decoded?.lang).toBe("mr");
    expect(deriveStableReelId(decoded!)).toBe(reelId);

    const legacyA = deriveStableReelId({
      name: "Vinayak",
      dob: "1991-09-16",
      timeHm: "09:00",
      place: "Pune",
      lat: 18.52,
      lng: 73.86,
      lang: "mr"
    });
    const legacyB = deriveStableReelId({
      name: "Vinayak",
      dob: "1991-09-16",
      timeHm: "09:00",
      place: "Pune",
      lat: 18.52,
      lng: 73.86,
      lang: "mr"
    });
    expect(legacyA).toBe(legacyB);
    expect(legacyA.startsWith("rl_leg_")).toBe(true);
  });

  it("strictly enforces the 2-question bonus limit in DB storage across Q1, Q2, and blocked Q3", async () => {
    const reelId = "rl_test_limit_001";
    const meta = {
      reelId,
      devoteeName: "विनायक कुलकर्णी",
      dob: "1991-09-16",
      timeHm: "09:00",
      place: "पुणे",
      lang: "mr" as const,
      priestName: "श्रीराम पंडित"
    };

    const s0 = await checkCanAskReelsBonusQuestion(reelId);
    expect(s0.allowed).toBe(true);
    expect(s0.remaining).toBe(MAX_REELS_BONUS_QUESTIONS);

    const c1 = await commitReelsBonusAnswer(meta, {
      question: "करिअर कधी सुधारेल?",
      answer: "उत्तर १",
      paragraphs: ["पॅरा १", "पॅरा २"]
    });
    expect(c1.ok).toBe(true);
    expect(c1.state.questionsAsked).toBe(1);
    expect(c1.remaining).toBe(1);

    const c2 = await commitReelsBonusAnswer(meta, {
      question: "विवाह योग कधी आहे?",
      answer: "उत्तर २",
      paragraphs: ["पॅरा १", "पॅरा २"]
    });
    expect(c2.ok).toBe(true);
    expect(c2.state.questionsAsked).toBe(2);
    expect(c2.remaining).toBe(0);

    // 3rd question MUST be strictly blocked!
    const gate3 = await checkCanAskReelsBonusQuestion(reelId);
    expect(gate3.allowed).toBe(false);
    expect(gate3.remaining).toBe(0);

    const c3 = await commitReelsBonusAnswer(meta, {
      question: "तिसरा प्रश्न?",
      answer: "असाध्य",
      paragraphs: ["x"]
    });
    expect(c3.ok).toBe(false);
    if (!c3.ok) expect(c3.reason).toBe("limit_reached");
    expect((await getReelsBonusState(reelId)).questionsAsked).toBe(2);
  });

  it("generates accurate Marathi bonus answers with EXACTLY 2 rich paragraphs of 6–7 sentences each", async () => {
    const seed: BhavishyaReelsSeed = {
      reelId: "rl_test_mr_ans",
      name: "Vinayak Kulkarni",
      priestName: "Shreeram Pandit",
      dob: "1991-09-16",
      timeHm: "08:55",
      timePrecision: "exact",
      gender: "M",
      lang: "mr",
      lat: 18.5204,
      lng: 73.8567,
      place: "Pune",
      voiceId: INBUILT_INDIC_PARLER_VOICE.voiceId
    };

    const res = await generateReelsBonusAnswer({
      seed,
      question: "माझ्या करिअरमध्ये मोठी प्रगती कधी होईल?"
    });

    expect(res.paragraphs.length).toBe(2);
    expect(res.paragraphs[0]!.length).toBeGreaterThan(220);
    expect(res.paragraphs[1]!.length).toBeGreaterThan(220);
    // At least 6 sentences per paragraph!
    const p1Sentences = res.paragraphs[0]!.split(/[.!?।॥]+/).filter((s) => s.trim().length > 5);
    const p2Sentences = res.paragraphs[1]!.split(/[.!?।॥]+/).filter((s) => s.trim().length > 5);
    expect(p1Sentences.length).toBeGreaterThanOrEqual(6);
    expect(p2Sentences.length).toBeGreaterThanOrEqual(6);
    expect(needsTranslationInTargetLang(res.paragraphs[0], "mr")).toBe(false);
    expect(needsTranslationInTargetLang(res.paragraphs[1], "mr")).toBe(false);
    expect(res.answer).toContain("विनायक कुलकर्णी");
    expect(res.answer).toContain("श्रीराम पंडित");
    expect(res.chartBasis.lagna.length).toBeGreaterThan(0);
  });

  it("disables input strictly in ReelsBonusModal once 2/2 questions are stored in DB", async () => {
    const reelId = "rl_modal_done";
    await commitReelsBonusAnswer(
      {
        reelId,
        devoteeName: "विनायक कुलकर्णी",
        dob: "1991-09-16",
        timeHm: "09:00",
        place: "पुणे",
        lang: "mr",
        priestName: "श्रीराम पंडित"
      },
      { question: "प्रश्न १", answer: "उत्तर १", paragraphs: ["उत्तर १ पॅरा"] }
    );
    await commitReelsBonusAnswer(
      {
        reelId,
        devoteeName: "विनायक कुलकर्णी",
        dob: "1991-09-16",
        timeHm: "09:00",
        place: "पुणे",
        lang: "mr",
        priestName: "श्रीराम पंडित"
      },
      { question: "प्रश्न २", answer: "उत्तर २", paragraphs: ["उत्तर २ पॅरा"] }
    );

    const state = await getReelsBonusState(reelId);
    render(
      <ReelsBonusModal
        isOpen
        reelId={reelId}
        seed={{
          reelId,
          name: "विनायक कुलकर्णी",
          priestName: "श्रीराम पंडित",
          dob: "1991-09-16",
          timeHm: "09:00",
          timePrecision: "exact",
          gender: "M",
          lang: "mr",
          lat: 18.52,
          lng: 73.86,
          place: "पुणे",
          voiceId: INBUILT_INDIC_PARLER_VOICE.voiceId
        }}
        language="mr"
        priestName="श्रीराम पंडित"
        voiceProfile={INBUILT_INDIC_PARLER_VOICE}
        initialBonusState={state}
        onBonusStateChange={() => {}}
        onCloseToReels={() => {}}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId("bonus-question-input")).toBeDisabled();
      expect(screen.getByTestId("bonus-submit-btn")).toBeDisabled();
      expect(screen.getByTestId("bonus-completed-banner")).toBeInTheDocument();
    });
    expect(screen.getByTestId("bonus-answer-card-1")).toBeInTheDocument();
    expect(screen.getByTestId("bonus-answer-card-2")).toBeInTheDocument();
  });

  it("shows live localized Devotee Name & Priest Name preview and auto-selects inbuilt voice for Marathi links in Studio", async () => {
    render(<BhavishyaReelsStudioPage />);

    fireEvent.change(screen.getByTestId("reels-name-input"), { target: { value: "Vinayak Kulkarni" } });
    fireEvent.change(screen.getByTestId("reels-dob-input"), { target: { value: "1991-09-16" } });
    const langSelect = screen.getByLabelText(/Reel Language/i);
    fireEvent.change(langSelect, { target: { value: "mr" } });

    expect(screen.getByTestId("reels-localized-name-preview").textContent).toContain("विनायक कुलकर्णी");
    expect(screen.getByTestId("reels-localized-priest-preview").textContent).toContain("श्रीराम पंडित");

    fireEvent.click(screen.getByTestId("reels-generate-link-btn"));
    const box = screen.getByTestId("reels-generated-link-box");
    const input = box.querySelector("input") as HTMLInputElement;
    const url = new URL(input.value);
    const decoded = decodeBhavishyaReelsToken(url.searchParams.get("t") || "");

    expect(decoded?.lang).toBe("mr");
    expect(decoded?.name).toBe("विनायक कुलकर्णी");
    expect(decoded?.priestName).toBe("श्रीराम पंडित");
    expect(decoded?.voiceId).toBe(DEFAULT_MASTER_CLOUD_VOICE.voiceId);
    expect(decoded?.reelId?.startsWith("rl_")).toBe(true);
    expect(box.textContent).toContain("Share on WhatsApp");
    expect(REELS_EXTRA_I18N.mr.whatsappShareMsg("विनायक", "https://x.test")).toContain("तुमचे वैयक्तिक ३डी भविष्य रील्स");
  });
});
