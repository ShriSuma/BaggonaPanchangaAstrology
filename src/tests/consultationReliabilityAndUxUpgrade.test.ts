import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("../services/firebase", () => ({
  firestore: null,
  firebaseAuth: null,
  app: null
}));

const mockGenerateContent = vi.fn();
vi.mock("@google/generative-ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@google/generative-ai")>();
  return {
    ...actual,
    GoogleGenerativeAI: vi.fn(() => ({
      getGenerativeModel: vi.fn(() => ({
        generateContent: mockGenerateContent
      }))
    }))
  };
});

import {
  generateSessionToken,
  createConsultationSession,
  startConsultationTimer,
  expireConsultationSession,
  addConsultationMessage,
  getConsultationSession
} from "../features/consultation/consultationDbService";
import { ContinuousSpeechEngine } from "../features/consultation/consultationSpeechService";
import { askGemini } from "../core/GeminiEngine";
import { INDIC_VOICE_DESCRIPTIONS } from "../../lib/indicTtsCore.mjs";
import {
  fetchVerifiedOrderFromFirestoreRest,
  getServerVerifiedOrder
} from "../../api/payment-webhook";

describe("20-Minute Consultation Reliability & UX Upgrades", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("1. generateSessionToken generates distinct 14-char bgn_ tokens", () => {
    const tokens = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const t = generateSessionToken();
      expect(t).toMatch(/^bgn_[a-z0-9]{10}$/);
      tokens.add(t);
    }
    expect(tokens.size).toBe(40);
  });

  it("2. Serializes concurrent addConsultationMessage calls and preserves both messages + rulingsLedger", async () => {
    const session = await createConsultationSession({
      name: "Ananya Rao",
      dob: "1995-05-15",
      tob: "10:30",
      place: "Gokarna",
      language: "kn",
      paymentStatus: "paid",
      amountInr: 250,
      packageTier: "standard"
    });
    await startConsultationTimer(session.id);

    const tBase = Date.now() + 100;
    const userMsg = {
      id: "msg_user_1",
      sender: "user" as const,
      text: "ನನ್ನ ವೃತ್ತಿ ಜೀವನ ಹೇಗಿರುತ್ತದೆ?",
      timestamp: new Date(tBase).toISOString()
    };
    const astroMsg = {
      id: "msg_astro_1",
      sender: "astrologer" as const,
      text: "ಶನಿ ಮಹಾದಶೆಯಲ್ಲಿ ಉತ್ತಮ ಪ್ರಗತಿ ಇದೆ.",
      timestamp: new Date(tBase + 500).toISOString()
    };
    const updatedLedger = [
      {
        domain: "career",
        ruling: "Strong 10th house elevation after March 2027",
        questionSummary: userMsg.text,
        timestamp: astroMsg.timestamp
      }
    ];

    await Promise.all([
      addConsultationMessage(session.id, userMsg),
      addConsultationMessage(session.id, astroMsg, updatedLedger as any)
    ]);

    const reloaded = await getConsultationSession(session.id);
    expect(reloaded).not.toBeNull();
    const ids = reloaded!.messages.map((m) => m.id);
    expect(ids).toContain("msg_user_1");
    expect(ids).toContain("msg_astro_1");
    expect(ids.indexOf("msg_user_1")).toBeLessThan(ids.indexOf("msg_astro_1"));
    expect(reloaded!.rulingsLedger).toHaveLength(1);
    expect(reloaded!.rulingsLedger![0].domain).toBe("career");
  });

  it("3. Rejects new user messages after expiry while saving in-flight astrologer answer within 45s grace", async () => {
    const session = await createConsultationSession({
      name: "Karthik Hegde",
      dob: "1992-08-19",
      tob: "07:45",
      place: "Udupi",
      language: "en",
      paymentStatus: "paid",
      amountInr: 250,
      packageTier: "standard"
    });
    await startConsultationTimer(session.id);

    await addConsultationMessage(session.id, {
      id: "msg_q_before_expiry",
      sender: "user",
      text: "Will my job transfer happen soon?",
      timestamp: new Date(Date.now() + 200).toISOString()
    });

    await expireConsultationSession(session.id);

    await expect(
      addConsultationMessage(session.id, {
        id: "msg_late_user_inject",
        sender: "user",
        text: "Another question after expiry",
        timestamp: new Date(Date.now() + 500).toISOString()
      })
    ).rejects.toThrow("expired");

    await expect(
      addConsultationMessage(
        session.id,
        {
          id: "msg_inflight_reply",
          sender: "astrologer",
          text: "Your in-flight transfer analysis shows relocation in Q2.",
          timestamp: new Date(Date.now() + 800).toISOString()
        },
        undefined,
        { allowGraceForInFlightReply: true }
      )
    ).resolves.toBeUndefined();

    const reloaded = await getConsultationSession(session.id);
    expect(reloaded?.messages.some((m) => m.id === "msg_inflight_reply")).toBe(true);
  });

  it("4. ContinuousSpeechEngine stops loop cleanly on fatal mic errors and start() throws", () => {
    let instance: any = null;
    class MockSpeechRecognition {
      lang = "";
      continuous = true;
      interimResults = true;
      maxAlternatives = 1;
      onresult: any = null;
      onerror: any = null;
      onend: any = null;
      constructor() {
        instance = this;
      }
      start() {
        throw new Error("Audio subsystem busy");
      }
      stop() {}
      abort() {}
    }

    (window as any).SpeechRecognition = MockSpeechRecognition;
    const errors: string[] = [];
    const states: boolean[] = [];

    const engine = new ContinuousSpeechEngine("en");
    const started = engine.start("", {
      onTranscriptUpdate: () => {},
      onTimeTick: () => {},
      onStateChange: (s) => states.push(s),
      onError: (err) => errors.push(err)
    });

    expect(started).toBe(false);
    expect(states).toContain(false);
    expect(errors.length).toBeGreaterThan(0);

    // Also verify fatal 'audio-capture' stops engine cleanly when already started
    class HealthyStartMock extends MockSpeechRecognition {
      start() {}
    }
    (window as any).SpeechRecognition = HealthyStartMock;
    const engine2 = new ContinuousSpeechEngine("kn");
    const errors2: string[] = [];
    const states2: boolean[] = [];
    const ok = engine2.start("", {
      onTranscriptUpdate: () => {},
      onTimeTick: () => {},
      onStateChange: (s) => states2.push(s),
      onError: (err) => errors2.push(err)
    });
    expect(ok).toBe(true);
    instance.onerror({ error: "audio-capture" });
    expect(errors2.some((e) => /microphone/i.test(e))).toBe(true);
    expect(states2[states2.length - 1]).toBe(false);

    delete (window as any).SpeechRecognition;
  });

  it("5. askGemini enforces timeoutMs and keeps previous user turn immutable when history ends in user", async () => {
    let capturedContents: any[] = [];
    mockGenerateContent.mockImplementationOnce(async ({ contents }) => {
      capturedContents = JSON.parse(JSON.stringify(contents));
      return { response: { text: () => "Shubhamastu response" } };
    });

    const historyTurn = { role: "user" as const, text: "First question" };
    const ans = await askGemini("Followup question", "Chart context", "test-api-key", "en", {
      retries: 1,
      conversationHistory: [historyTurn]
    });

    expect(ans).toBe("Shubhamastu response");
    expect(capturedContents.map((c) => c.role)).toEqual(["user", "model", "user"]);
    expect(capturedContents[0].parts[0].text).toBe("First question");
    expect(capturedContents[2].parts[0].text).toContain("Followup question");

    mockGenerateContent.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          setTimeout(() => resolve({ response: { text: () => "Too late" } }), 250);
        })
    );

    await expect(
      askGemini("Slow question", "Chart context", "test-api-key", "en", {
        retries: 1,
        timeoutMs: 40
      })
    ).rejects.toThrow(/Gemini timeout after 40ms/i);
  });

  it("6. INDIC_VOICE_DESCRIPTIONS covers all 7 languages including Malayalam and Marathi", () => {
    expect(INDIC_VOICE_DESCRIPTIONS.kn).toBeTruthy();
    expect(INDIC_VOICE_DESCRIPTIONS.en).toBeTruthy();
    expect(INDIC_VOICE_DESCRIPTIONS.hi).toBeTruthy();
    expect(INDIC_VOICE_DESCRIPTIONS.te).toBeTruthy();
    expect(INDIC_VOICE_DESCRIPTIONS.ta).toBeTruthy();
    expect(INDIC_VOICE_DESCRIPTIONS.ml).toBeTruthy();
    expect(INDIC_VOICE_DESCRIPTIONS.mr).toBeTruthy();
  });

  it("7. fetchVerifiedOrderFromFirestoreRest recovers verified order on cold lambda and caches it", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        fields: {
          status: { stringValue: "VERIFIED" },
          amountInr: { doubleValue: 499 },
          packageType: { stringValue: "vip_consultation_499" },
          utr: { stringValue: "UTR_998877" },
          paymentId: { stringValue: "pay_998877" },
          verificationSource: { stringValue: "RAZORPAY_WEBHOOK" },
          verifiedAt: { stringValue: "2026-12-07T10:15:00.000Z" }
        }
      })
    } as any);

    const order = await fetchVerifiedOrderFromFirestoreRest("ORD_COLD_499");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(order).not.toBeNull();
    expect(order?.status).toBe("PAID");
    expect(order?.amountInr).toBe(499);
    expect(order?.webhookSignatureVerified).toBe(true);
    expect(getServerVerifiedOrder("ORD_COLD_499")?.paymentId).toBe("pay_998877");
  });
});
