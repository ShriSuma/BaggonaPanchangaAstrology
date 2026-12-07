import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup, within } from "@testing-library/react";
import { ConsultationChatPage } from "../features/consultation/ConsultationChatPage";
import type { ConsultationSession } from "../features/consultation/consultationTypes";
import {
  getConsultationSession,
  createConsultationSession,
  updateDevoteeContact,
  startConsultationTimer,
  extendConsultationPaidMinutes,
  submitConsultationReview
} from "../features/consultation/consultationDbService";
import {
  streamSentencePipeline,
  pauseClonedAudio,
  resumeClonedAudio,
  seekClonedAudio
} from "../features/audio/aiVoiceCloneEngine";
import { launchRazorpayCheckoutForOrder } from "../features/hotelSecret/antarangaService";

const {
  mockStreamCallbacks,
  mockLaunchRzp,
  mockSessionsMap
} = vi.hoisted(() => ({
  mockStreamCallbacks: {
    onStart: undefined as undefined | (() => void),
    onEnd: undefined as undefined | (() => void),
    onError: undefined as undefined | ((e: any) => void)
  },
  mockLaunchRzp: vi.fn(),
  mockSessionsMap: new Map<string, ConsultationSession>()
}));

vi.mock("../services/firebase", () => ({
  firestore: null,
  auth: null
}));

vi.mock("../stores/appStore", () => ({
  useAppStore: (selector?: (s: any) => any) => {
    const state = { geminiApiKey: "" };
    return selector ? selector(state) : state;
  }
}));

vi.mock("../stores/kundliViewerStore", () => ({
  useKundliViewerStore: (selector?: (s: any) => any) => {
    const state = { session: null, draftInput: null };
    return selector ? selector(state) : state;
  }
}));

vi.mock("../features/hotelSecret/antarangaService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../features/hotelSecret/antarangaService")>();
  return {
    ...actual,
    launchRazorpayCheckoutForOrder: mockLaunchRzp,
    generateHotelOrderId: vi.fn(() => "BGN_WEB_TEST123")
  };
});

vi.mock("../features/audio/aiVoiceCloneEngine", () => ({
  synthesizeAndPlayClonedVoice: vi.fn(async () => () => {}),
  stopClonedAudio: vi.fn(),
  streamSentencePipeline: vi.fn(
    (
      _text: string,
      _lang: string,
      _vid?: string,
      onEnd?: () => void,
      onStart?: () => void,
      onError?: (e: any) => void
    ) => {
      mockStreamCallbacks.onStart = onStart;
      mockStreamCallbacks.onEnd = onEnd;
      mockStreamCallbacks.onError = onError;
      return () => {};
    }
  ),
  prewarmIndicAudio: vi.fn(async () => null),
  pauseClonedAudio: vi.fn(),
  resumeClonedAudio: vi.fn(async () => {}),
  seekClonedAudio: vi.fn(),
  getVoiceIdForLanguage: vi.fn(() => "voice_kannada_male")
}));

vi.mock("../features/consultation/consultationDbService", () => ({
  getConsultationSession: vi.fn(async (id: string) => mockSessionsMap.get(id) || null),
  createConsultationSession: vi.fn(async (input: any) => {
    const created: ConsultationSession = {
      id: `bgn_created_${mockSessionsMap.size + 1}`,
      name: input.name,
      dob: input.dob,
      tob: input.tob,
      place: input.place,
      lat: input.lat ?? 14.5479,
      lng: input.lng ?? 74.3188,
      timezone: input.timezone ?? 5.5,
      language: input.language || "en",
      gender: input.gender,
      paymentStatus: input.paymentStatus,
      amountInr: input.amountInr,
      packageTier: input.packageTier,
      razorpayOrderId: input.razorpayOrderId,
      createdAt: new Date().toISOString(),
      status: "pending",
      messages: [],
      durationMinutes: 20,
      graceDeleteMinutes: 360,
      priestName: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
      priestPhone: "9972339362"
    };
    mockSessionsMap.set(created.id, created);
    return created;
  }),
  updateDevoteeContact: vi.fn(async (id: string, contact: any) => {
    const existing = mockSessionsMap.get(id)!;
    const updated: ConsultationSession = {
      ...existing,
      ...(contact.phone ? { userPhone: contact.phone, hasProvidedContact: true } : {}),
      ...(contact.email ? { userEmail: contact.email } : {}),
      ...(contact.gender ? { gender: contact.gender } : {})
    };
    mockSessionsMap.set(id, updated);
    return updated;
  }),
  startConsultationTimer: vi.fn(async (id: string) => {
    const existing = mockSessionsMap.get(id)!;
    const started: ConsultationSession = {
      ...existing,
      status: "active",
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
      messages: [
        {
          id: `welcome_${Date.now()}`,
          sender: "astrologer",
          text: `Namaskara ${existing.name}, first line.\n\nSecond paragraph of greeting.`,
          timestamp: new Date().toISOString()
        }
      ]
    };
    mockSessionsMap.set(id, started);
    return started;
  }),
  extendConsultationPaidMinutes: vi.fn(async (id: string, mins: number) => {
    const existing = mockSessionsMap.get(id)!;
    const revived: ConsultationSession = {
      ...existing,
      status: "active",
      durationMinutes: (existing.durationMinutes || 20) + mins,
      expiresAt: new Date(Date.now() + mins * 60 * 1000).toISOString()
    };
    mockSessionsMap.set(id, revived);
    return revived;
  }),
  expireConsultationSession: vi.fn(async () => {}),
  addConsultationMessage: vi.fn(async () => {}),
  decodeSecureConsultationToken: vi.fn((token: string) => ({
    isValid: true,
    sessionId: token
  })),
  encodeSecureConsultationToken: vi.fn((id: string) => `bgn_cst_${id}.sig`),
  claimBonusMinute: vi.fn(),
  isValidPhoneNumber: vi.fn((p: string) => /^\d{10}$/.test(p.replace(/\D/g, ""))),
  isValidEmailAddress: vi.fn((e: string) => e.includes("@")),
  recordConsultationQuestion: vi.fn(async () => {}),
  submitConsultationReview: vi.fn(async () => {}),
  hasUserReviewedOrDismissedSession: vi.fn(() => false),
  markSessionReviewDismissed: vi.fn()
}));

vi.mock("../features/consultation/consultationPanchangaService", () => ({
  computeDevoteePanchangaProfile: vi.fn(async (s: ConsultationSession) => ({
    name: s.name,
    devoteeName: s.name,
    dob: s.dob,
    tob: s.tob,
    place: s.place,
    dobFormatted: s.dob,
    tobFormatted: s.tob,
    vaara: "Monday (Somavara)",
    vaaraRaw: "Monday",
    vaaraLord: "Moon",
    vaaraWithLord: "Monday (Moon)",
    janmaHora: "Jupiter Hora",
    horaLord: "Jupiter",
    tithi: "Shukla Dashami",
    paksha: "Shukla Paksha",
    nakshatra: "Rohini (Pada 2)",
    nakshatraWithPada: "Rohini (Pada 2)",
    pada: 2,
    rashi: "Vrishabha",
    moonRashi: "Vrishabha",
    lagna: "Simha",
    yoga: "Siddha",
    karana: "Bava",
    runningDasha: "Guru Mahadasha - Shani Antardasha",
    currentDasha: "Guru Mahadasha",
    gender: s.gender || "unspecified",
    labels: {
      cardTitle: "॥ Birth Patrika ॥",
      cardSubtitle: "Baggona Panchanga Gokarna",
      sanctumTitle: "Shri Mahabaleshwara • Gokarna",
      devoteeNameLabel: "Devotee Name",
      placeLabel: "Birth Place",
      dobLabel: "Date of Birth",
      tobLabel: "Time of Birth",
      limbsTitle: "Panchanga Coordinates",
      vaaraLabel: "Vaara",
      vaaraLordLabel: "Lord",
      horaLabel: "Janma Hora",
      tithiLabel: "Tithi",
      nakshatraLabel: "Nakshatra",
      rashiLabel: "Moon Rashi",
      lagnaLabel: "Lagna",
      yogaLabel: "Nitya Yoga",
      karanaLabel: "Karana",
      dashaLabel: "Running Dasha",
      phonePromptLabel: "Mobile Number",
      phonePlaceholder: "10-digit mobile number",
      startConsultationBtn: "Start Consultation (20 Min)",
      startingBtn: "Starting...",
      sacredNotice: "20-Min Live Consultation",
      priestTitle: "Chief Priest: Shreeram Pandit",
      priestLocationPhone: "Gokarna • 9972339362",
      toggleViewShow: "Show Details",
      toggleViewHide: "Hide Details",
      validPhoneBadge: "✓ Verified",
      enter10DigitsHint: "Enter 10 digits"
    }
  }))
}));

vi.mock("../features/consultation/consultationSpeechService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../features/consultation/consultationSpeechService")>();
  return {
    ...actual,
    ContinuousSpeechEngine: vi.fn().mockImplementation(() => ({
      setLanguage: vi.fn(),
      start: vi.fn((_initial: string, callbacks: any) => {
        callbacks?.onStateChange?.(true);
        callbacks?.onTranscriptUpdate?.("when when will i get job", true);
        return true;
      }),
      stop: vi.fn(() => "when when will i get job")
    })),
    refineSpokenConsultationQuestion: vi.fn(async () => "When will I get a stable job?")
  };
});

describe("Consultation UI, TTS Loading/Streaming & Conversion Funnel Audit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLaunchRzp.mockReset();
    mockSessionsMap.clear();
    mockStreamCallbacks.onStart = undefined;
    mockStreamCallbacks.onEnd = undefined;
    mockStreamCallbacks.onError = undefined;
    localStorage.clear();
    window.history.replaceState({}, "", "/consultation");
  });

  afterEach(() => {
    cleanup();
  });

  it("1. Replaces dead-end noTokenProvided screen with prefilled Self-Serve Conversion Funnel & auto-opens live Patrika after Razorpay checkout", async () => {
    window.history.replaceState(
      {},
      "",
      "/consultation?book=1&name=Kavya+Rao&dob=1996-03-14&tob=07:45&place=Bengaluru&gender=female&lang=en&tier=vip"
    );

    mockLaunchRzp.mockResolvedValueOnce({
      verified: true,
      configured: true,
      transactionId: "pay_vip_499_tx"
    });

    render(<ConsultationChatPage />);

    const funnel = await screen.findByTestId("self-serve-booking-funnel");
    expect(funnel).toBeDefined();
    expect((screen.getByLabelText(/Full Name/i) as HTMLInputElement).value).toBe("Kavya Rao");
    expect((screen.getByLabelText(/Place of Birth/i) as HTMLInputElement).value).toBe("Bengaluru");

    // Submit checkout
    const payBtn = screen.getByTestId("self-serve-submit-btn");
    fireEvent.click(payBtn);

    await waitFor(() => {
      expect(launchRazorpayCheckoutForOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          amountInr: 499,
          packageType: "consult_vip_499",
          devoteeName: "Kavya Rao"
        })
      );
    });

    await waitFor(() => {
      expect(createConsultationSession).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Kavya Rao",
          gender: "female",
          language: "en",
          amountInr: 499,
          packageTier: "vip",
          paymentStatus: "paid"
        })
      );
    });

    // Auto-opens into the Patrika landing card!
    expect(await screen.findByTestId("patrika-4pada-preview")).toBeDefined();
  });

  it("2. Shows clean Razorpay offline/test fallback guidance & starter preview option when Razorpay keys are unconfigured", async () => {
    window.history.replaceState({}, "", "/consultation?name=Rohan&lang=en");
    mockLaunchRzp.mockResolvedValueOnce({
      verified: false,
      configured: false,
      error: "RAZORPAY_KEYS_NOT_SET"
    });

    render(<ConsultationChatPage />);
    await screen.findByTestId("self-serve-booking-funnel");

    const payBtn = screen.getByRole("button", { name: /Unlock Full 20-Min Live Consultation/i });
    fireEvent.click(payBtn);

    const fallbackBox = await screen.findByTestId("razorpay-fallback-guidance");
    expect(fallbackBox.textContent).toContain("9972339362");

    const previewBtn = screen.getByRole("button", { name: /Open Starter Birth Patrika Preview/i });
    fireEvent.click(previewBtn);

    await waitFor(() => {
      expect(createConsultationSession).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Rohan",
          paymentStatus: "trial",
          packageTier: "trial"
        })
      );
    });
  });

  it("3. Enforces inline phone validation on #patrika-phone-input, captures optional gender, and drives explicit loading -> playing state on sample audio hook", async () => {
    const pendingSession: ConsultationSession = {
      id: "bgn_pending_onboard",
      name: "Meera",
      dob: "1993-04-12",
      tob: "08:15",
      place: "Mysuru",
      lat: 12.3,
      lng: 76.6,
      timezone: 5.5,
      language: "en",
      createdAt: new Date().toISOString(),
      status: "pending",
      messages: [],
      durationMinutes: 20,
      graceDeleteMinutes: 360
    };
    mockSessionsMap.set(pendingSession.id, pendingSession);

    render(<ConsultationChatPage sessionId={pendingSession.id} />);

    // Gender selector, 4-Pada preview & sample audio button render cleanly
    const genderBox = await screen.findByTestId("patrika-gender-selector");
    expect(genderBox).toBeDefined();
    expect(screen.getByTestId("patrika-4pada-preview")).toBeDefined();

    // Clicking Start without phone enforces inline error directly on #patrika-phone-input (no modal popup)
    const startBtns = screen.getAllByRole("button", { name: /Start Consultation/i });
    fireEvent.click(startBtns[0]);
    const phoneErr = await screen.findByRole("alert");
    expect(phoneErr.id).toBe("patrika-phone-error");
    expect(startConsultationTimer).not.toHaveBeenCalled();

    // Sample audio hook transitions idle -> loading (Synthesizing voice...) -> playing
    const sampleBtn = screen.getByTestId("patrika-sample-audio-btn");
    fireEvent.click(sampleBtn);
    expect(sampleBtn.textContent).toContain("Synthesizing voice...");
    expect(sampleBtn.textContent).not.toContain("Playing");

    mockStreamCallbacks.onStart?.();
    await waitFor(() => {
      expect(sampleBtn.textContent).toContain("Playing");
    });

    // Select Female gender + enter valid 10-digit mobile -> starts session cleanly
    fireEvent.click(screen.getByRole("button", { name: /Female/i }));
    const phoneInput = document.getElementById("patrika-phone-input") as HTMLInputElement;
    fireEvent.change(phoneInput, { target: { value: "9876543210" } });
    fireEvent.click(startBtns[0]);

    await waitFor(() => {
      expect(updateDevoteeContact).toHaveBeenCalledWith(
        pendingSession.id,
        expect.objectContaining({ phone: "9876543210", gender: "female" })
      );
      expect(startConsultationTimer).toHaveBeenCalledWith(pendingSession.id);
    });
  });

  it("4. Tracks loading -> playing -> paused -> seek TTS states, omits Key Verdict on welcome_*, protects teen badge from baby icon, and shows Seva CTA on Dosha card", async () => {
    const teenDobYear = new Date().getFullYear() - 15;
    const activeSession: ConsultationSession = {
      id: "bgn_active_audio",
      name: "Aarav",
      dob: `${teenDobYear}-06-10`,
      tob: "11:00",
      place: "Udupi",
      lat: 13.34,
      lng: 74.74,
      timezone: 5.5,
      language: "en",
      gender: "male",
      createdAt: new Date().toISOString(),
      status: "active",
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 18 * 60 * 1000).toISOString(),
      durationMinutes: 20,
      graceDeleteMinutes: 360,
      messages: [
        {
          id: "welcome_12345",
          sender: "astrologer",
          text: "Welcome paragraph one.\n\nWelcome paragraph two.",
          timestamp: new Date().toISOString()
        },
        {
          id: "msg_user_1",
          sender: "user",
          text: "How are my exams?",
          timestamp: new Date().toISOString()
        },
        {
          id: "msg_astro_1",
          sender: "astrologer",
          text: "Direct verdict paragraph.\n\nDetailed chart explanation paragraph.",
          timestamp: new Date().toISOString(),
          activeDoshaCard: {
            doshaId: "kuja_dosha",
            doshaName: "Kuja Dosha",
            technicalWhy: "Mars in 8th house",
            currentLifeProblems: "Impatience and restlessness",
            recommendedPooja: "Subramanya Shanti at Gokarna",
            priestName: "Shreeram Pandit",
            priestPhone: "9972339362"
          }
        }
      ]
    };
    mockSessionsMap.set(activeSession.id, activeSession);

    render(<ConsultationChatPage sessionId={activeSession.id} />);

    // Slim 4-Pada strip appears under active header without raw seconds
    expect(await screen.findByTestId("slim-pada-progress-strip")).toBeDefined();
    expect(screen.queryByText(/\(\d{3,4}s\)/)).toBeNull();

    // Teen (15 yrs) never gets baby icon badge
    expect(screen.queryByText(/👶/)).toBeNull();

    // Welcome_* message does NOT get Key Verdict pill; only msg_astro_1 gets it once in main chat thread
    const mainChat = screen.getByRole("main");
    expect(within(mainChat).getAllByText("Key Verdict")).toHaveLength(1);

    // Dosha card renders Book Gokarna Parihara Seva CTA linking to /seva
    const sevaLink = screen.getByTestId("dosha-book-seva-cta") as HTMLAnchorElement;
    expect(sevaLink.getAttribute("href")).toContain("/seva?");

    // Auto-play toggle works cleanly
    const autoPlayBtn = screen.getByTestId("autoplay-replies-toggle");
    fireEvent.click(autoPlayBtn);
    expect(localStorage.getItem("bgn_consult_autoplay_replies")).toBe("1");

    // Click Listen on msg_astro_1 -> immediately shows loading spinner + "Synthesizing voice..." (NO Stop/Playing yet!)
    const listenBtns = screen.getAllByRole("button", { name: /▶️ Listen/i });
    fireEvent.click(listenBtns[1]);

    expect(streamSentencePipeline).toHaveBeenCalled();
    expect(screen.getByText(/Synthesizing voice/i)).toBeDefined();
    expect(screen.getByTestId("tts-loading-cancel-msg_astro_1")).toBeDefined();

    // Simulate stream audio start -> transitions to playing with Pause, -10s, +10s, Stop
    mockStreamCallbacks.onStart?.();
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Pause/i })).toBeDefined();
    });

    fireEvent.click(screen.getByRole("button", { name: /-10s/i }));
    expect(seekClonedAudio).toHaveBeenCalledWith(-10);

    fireEvent.click(screen.getByRole("button", { name: /\+10s/i }));
    expect(seekClonedAudio).toHaveBeenCalledWith(10);

    fireEvent.click(screen.getByRole("button", { name: /Pause/i }));
    expect(pauseClonedAudio).toHaveBeenCalled();

    const resumeBtn = await screen.findByRole("button", { name: /Resume/i });
    fireEvent.click(resumeBtn);
    expect(resumeClonedAudio).toHaveBeenCalled();
  });

  it("5. Renders unified expiry Sanctuary Completion Card, unlocks live session via +10 Min (₹99), and shows Referral Reward after non-blocking 5-star review", async () => {
    const expiredSession: ConsultationSession = {
      id: "bgn_expired_upsell",
      name: "Suresh",
      dob: "1988-09-20",
      tob: "06:30",
      place: "Hubballi",
      lat: 15.36,
      lng: 75.12,
      timezone: 5.5,
      language: "en",
      gender: "male",
      createdAt: new Date().toISOString(),
      status: "expired",
      startedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      expiresAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      deleteAt: new Date(Date.now() + 355 * 60 * 1000).toISOString(),
      durationMinutes: 20,
      graceDeleteMinutes: 360,
      messages: [
        {
          id: "msg_user_exp",
          sender: "user",
          text: "Career outlook?",
          timestamp: new Date().toISOString()
        },
        {
          id: "msg_astro_exp",
          sender: "astrologer",
          text: "Career outlook is steady.",
          timestamp: new Date().toISOString()
        }
      ]
    };
    mockSessionsMap.set(expiredSession.id, expiredSession);

    render(<ConsultationChatPage sessionId={expiredSession.id} />);

    // Exactly ONE Sanctuary Completion Card (no double cards!)
    const cards = await screen.findAllByTestId("sanctuary-completion-card");
    expect(cards).toHaveLength(1);

    // Pre-filled /antaranga deep links for Sampoorna 25-Ch PDF and 1-Month Panchanga QR
    const sampoornaLink = screen.getByTestId("upgrade-sampoorna-link") as HTMLAnchorElement;
    expect(sampoornaLink.getAttribute("href")).toContain("/antaranga?");
    expect(sampoornaLink.getAttribute("href")).toContain("mode=pdf");
    const panchangaQrLink = screen.getByTestId("book-panchanga-qr-link") as HTMLAnchorElement;
    expect(panchangaQrLink.getAttribute("href")).toContain("mode=calendar");

    // Inline non-blocking 5-star review unlocks Family Referral Reward badge
    const inlineRatingCard = screen.getByTestId("inline-expiry-rating-card");
    expect(inlineRatingCard).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: /Submit Review/i }));

    await waitFor(() => {
      expect(submitConsultationReview).toHaveBeenCalled();
    });
    expect(await screen.findByTestId("family-referral-reward-badge")).toBeDefined();

    // +10 Min Top-Up (₹99) revives live session cleanly!
    mockLaunchRzp.mockResolvedValueOnce({
      verified: true,
      configured: true,
      transactionId: "pay_ext10_99_tx"
    });
    fireEvent.click(screen.getByTestId("topup-10min-btn"));

    await waitFor(() => {
      expect(launchRazorpayCheckoutForOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          amountInr: 99,
          packageType: "consult_ext10_99"
        })
      );
      expect(extendConsultationPaidMinutes).toHaveBeenCalledWith(
        expiredSession.id,
        10,
        expect.objectContaining({
          amountInr: 99,
          packageTier: "extension"
        })
      );
    });

    // Live chat input box & slim 4-Pada strip are revived cleanly!
    expect(await screen.findByTestId("slim-pada-progress-strip")).toBeDefined();
  });

  it("6. Supports Family Instant Checkout modal generating a shareable second consultation link", async () => {
    const activeSession: ConsultationSession = {
      id: "bgn_family_parent",
      name: "Prakash",
      dob: "1985-04-04",
      tob: "07:15",
      place: "Gokarna",
      lat: 14.5479,
      lng: 74.3188,
      timezone: 5.5,
      language: "en",
      gender: "male",
      createdAt: new Date().toISOString(),
      status: "active",
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      durationMinutes: 20,
      graceDeleteMinutes: 360,
      messages: [
        {
          id: "welcome_fam",
          sender: "astrologer",
          text: "Namaskara Prakash.",
          timestamp: new Date().toISOString()
        }
      ]
    };
    mockSessionsMap.set(activeSession.id, activeSession);

    render(<ConsultationChatPage sessionId={activeSession.id} />);
    const familyBtn = await screen.findByRole("button", {
      name: /Book Dedicated Consultation for Family/i
    });
    fireEvent.click(familyBtn);

    const famNameInput = await screen.findByPlaceholderText(/Lakshmi Bhat/i);
    fireEvent.change(famNameInput, { target: { value: "Lakshmi Bhat" } });

    mockLaunchRzp.mockResolvedValueOnce({
      verified: true,
      configured: true,
      transactionId: "pay_fam_399"
    });

    const checkoutBtn = screen.getByRole("button", { name: /Pay & Launch Link Instantly/i });
    fireEvent.click(checkoutBtn);

    await waitFor(() => {
      expect(launchRazorpayCheckoutForOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          amountInr: 399,
          packageType: "consult_family2_399",
          devoteeName: "Lakshmi Bhat"
        })
      );
      expect(createConsultationSession).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Lakshmi Bhat",
          packageTier: "family",
          amountInr: 399
        })
      );
    });

    expect(await screen.findByText(/Family Member Consultation Link Ready!/i)).toBeDefined();
  });

  it("7. Populates editable input with AI-refined voice confirmation banner instead of blind auto-send", async () => {
    const activeSession: ConsultationSession = {
      id: "bgn_voice_confirm",
      name: "Neha",
      dob: "1994-03-10",
      tob: "09:15",
      place: "Pune",
      lat: 18.52,
      lng: 73.85,
      timezone: 5.5,
      language: "en",
      gender: "female",
      createdAt: new Date().toISOString(),
      status: "active",
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 18 * 60 * 1000).toISOString(),
      durationMinutes: 20,
      graceDeleteMinutes: 360,
      messages: [
        {
          id: "welcome_voice",
          sender: "astrologer",
          text: "Namaskara Neha.",
          timestamp: new Date().toISOString()
        }
      ]
    };
    mockSessionsMap.set(activeSession.id, activeSession);

    render(<ConsultationChatPage sessionId={activeSession.id} />);
    await screen.findByTestId("slim-pada-progress-strip");

    // Start recording via Mic button
    const micBtn = screen.getByTitle(/Ask question by voice/i);
    fireEvent.click(micBtn);

    // Finish voice dictation -> triggers refiner -> shows editable preview confirmation banner
    const finishVoiceBtn = await screen.findByRole("button", { name: /Send Question/i });
    fireEvent.click(finishVoiceBtn);

    const banner = await screen.findByTestId("voice-refined-confirm-banner");
    expect(banner).toBeDefined();
    const textbox = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(textbox.value).toBe("When will I get a stable job?");
    // Question was NOT auto-sent blindly into chat thread before devotee confirmation!
    expect(
      within(screen.getByRole("main")).queryByText("When will I get a stable job?")
    ).toBeNull();
  });
});
