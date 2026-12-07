import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockGenerateContent, mockGetGenerativeModel } = vi.hoisted(() => {
  const mockGenerateContent = vi.fn();
  const mockGetGenerativeModel = vi.fn(() => ({
    generateContent: mockGenerateContent
  }));
  return { mockGenerateContent, mockGetGenerativeModel };
});

vi.mock("@google/generative-ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@google/generative-ai")>();
  class GoogleGenerativeAIMock {
    apiKey: string;
    constructor(apiKey: string) {
      this.apiKey = apiKey;
    }
    getGenerativeModel = mockGetGenerativeModel;
  }
  return {
    ...actual,
    GoogleGenerativeAI: GoogleGenerativeAIMock
  };
});

import { askGemini, type AskGeminiChatTurn } from "../core/GeminiEngine";
import {
  generateConsultationAnswer,
  buildSessionAntiRepetitionDirective
} from "../features/consultation/consultationAIEngine";
import {
  guardAndCleanGeminiScript
} from "../features/consultation/consultationFallbackReadings";
import type {
  ConsultationLanguage,
  ConsultationSession
} from "../features/consultation/consultationTypes";

function makeSession(overrides: Partial<ConsultationSession> = {}): ConsultationSession {
  return {
    id: "session-variety-kn-1",
    name: "ಕಾವ್ಯ",
    dob: "2001-05-14",
    tob: "09:15",
    place: "Bengaluru",
    language: "kn",
    lat: 12.9716,
    lng: 77.5946,
    timezone: 5.5,
    createdAt: new Date().toISOString(),
    status: "active",
    messages: [],
    durationMinutes: 20,
    graceDeleteMinutes: 20,
    priestName: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
    priestPhone: "9972339362",
    ...overrides
  };
}

describe("20-Minute Consultation Live GenAI Flow, Anti-Repetition & Conversational Tone", () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
    mockGetGenerativeModel.mockClear();
  });

  describe("1. GeminiEngine multi-turn history sanitization", () => {
    it("strips leading 'model' turns so contents[0].role is strictly 'user'", async () => {
      mockGenerateContent.mockResolvedValueOnce({
        response: { text: () => "ಕಾವ್ಯ ಅವರೇ, ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಸ್ಪಷ್ಟ ಉತ್ತರ ಇಲ್ಲಿದೆ." }
      });

      const historyWithLeadingWelcome: AskGeminiChatTurn[] = [
        { role: "model", text: "॥ ಓಂ ಗಣೇಶಾಯ ನಮಃ ॥ ನಮಸ್ಕಾರ, ನಾನು ಶ್ರೀರಾಮ್ ಪಂಡಿತ್..." },
        { role: "user", text: "ನನ್ನ ವೃತ್ತಿ ಜೀವನ ಹೇಗಿದೆ?" },
        { role: "model", text: "ಕಾವ್ಯ ಅವರೇ, ನಿಮ್ಮ ೧೦ನೇ ಸ್ಥಾನವು ಬಲಿಷ್ಠವಾಗಿದೆ." }
      ];

      const reply = await askGemini(
        "Follow-up question",
        "ಮುಂದಿನ ತಿಂಗಳು ಕೆಲಸ ಬದಲಾಯಿಸಬಹುದಾ?",
        "fake-test-api-key",
        "kn",
        {
          raw: true,
          temperature: 0.72,
          conversationHistory: historyWithLeadingWelcome
        }
      );

      expect(reply).toContain("ಕಾವ್ಯ ಅವರೇ");
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);

      const callArg = mockGenerateContent.mock.calls[0][0];
      expect(callArg).toBeTypeOf("object");
      expect(Array.isArray(callArg.contents)).toBe(true);
      expect(callArg.contents[0].role).toBe("user");
      expect(callArg.contents[0].parts[0].text).toContain("ನನ್ನ ವೃತ್ತಿ ಜೀವನ ಹೇಗಿದೆ?");
      expect(
        callArg.contents.some((c: { parts: Array<{ text: string }> }) =>
          c.parts[0].text.includes("ನಾನು ಶ್ರೀರಾಮ್ ಪಂಡಿತ್")
        )
      ).toBe(false);
    });

    it("handles history containing only leading 'model' turns without sending role:'model' first", async () => {
      mockGenerateContent.mockResolvedValueOnce({
        response: { text: () => "ಕಾವ್ಯ ಅವರೇ, ಪ್ರಸ್ತುತ ಗುರು ಬಲ ಉತ್ತಮವಾಗಿದೆ." }
      });

      await askGemini(
        "First user turn with welcome in history",
        "ನನ್ನ ಶಿಕ್ಷಣ ಮತ್ತು ಉದ್ಯೋಗ ಯೋಗ ಹೇಗಿದೆ?",
        "fake-test-api-key",
        "kn",
        {
          raw: true,
          temperature: 0.72,
          conversationHistory: [{ role: "model", text: "Welcome greeting only" }]
        }
      );

      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
      const callArg = mockGenerateContent.mock.calls[0][0];
      if (typeof callArg !== "string") {
        expect(callArg.contents[0].role).toBe("user");
      }
    });
  });

  describe("2. Session anti-repetition tracker & human conversational directives", () => {
    it("extracts prior openings/examples/closings and bans 'Maguve' and mango clichés", () => {
      const history: AskGeminiChatTurn[] = [
        { role: "user", text: "ನನ್ನ ಮದುವೆ ಯಾವಾಗ?" },
        {
          role: "model",
          text: "ಕಾವ್ಯ ಅವರೇ, ನಿಮ್ಮ ಸಪ್ತಮ ಭಾವದ ಫಲವು ಈಗ ಸಿದ್ಧವಾಗುತ್ತಿದೆ. ಮಾವಿನ ಕಾಯಿ ಮರದಲ್ಲೇ ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಮಾಗಿದಾಗ ಮಾತ್ರ ಸಿಹಿಯಾಗಿರುತ್ತದೆ. ಗೋಕರ್ಣದಲ್ಲಿ ಸಂಕಲ್ಪ ಮಾಡಿ ಧೈರ್ಯವಾಗಿರಿ."
        },
        { role: "user", text: "ಉದ್ಯೋಗ ಬದಲಾವಣೆ ಹೇಗಿದೆ?" },
        {
          role: "model",
          text: "ಕಾವ್ಯ ಅವರೇ, ನಿಮ್ಮ ೧೦ನೇ ಮನೆಯು ಉತ್ತಮ ಚಲನೆಯಲ್ಲಿದೆ. ಹೊಸ ಕಂಪನಿಗೆ ಸೇರುವ ಯೋಗ ೩ ತಿಂಗಳಲ್ಲಿದೆ. ಶುಭವಾಗಲಿ."
        }
      ];

      const directive = buildSessionAntiRepetitionDirective({
        conversationHistory: history,
        questionNumber: 3,
        language: "kn",
        devoteeName: "ಕಾವ್ಯ",
        ageYears: 25,
        currentQuestion: "ಅದಕ್ಕೆ ಸರಳ ಪರಿಹಾರ ಏನು?"
      });

      expect(directive).toContain("ಮಾವಿನ ಕಾಯಿ");
      expect(directive).toContain("ಕಾವ್ಯ ಅವರೇ");
      expect(directive).toMatch(/NEVER.*ಮಗುವೇ/);
      expect(directive).toContain("Already used openings");
      expect(directive).toContain("Already used analogies/examples");
      expect(directive).toContain("Already used closings");
      expect(directive).toContain("LIVE TURN #3");
    });

    it("cleans stray Devanagari punctuation and child-vocatives in guardAndCleanGeminiScript", () => {
      const knCleaned = guardAndCleanGeminiScript(
        "ಮಗುವೇ, ಕಾವ್ಯ ಅವರೇ, ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಶುಭ ಯೋಗವಿದೆ। ॐ ಶಾಂತಿ",
        "kn"
      );
      expect(knCleaned.ok).toBe(true);
      expect(knCleaned.sanitized).not.toContain("ಮಗುವೇ");
      expect(knCleaned.sanitized).not.toContain("।");
      expect(knCleaned.sanitized).not.toContain("ॐ");
      expect(knCleaned.sanitized).toContain("ಓಂ");
      expect(knCleaned.sanitized).toContain("ಕಾವ್ಯ ಅವರೇ");

      const langsAndVocatives: Array<[ConsultationLanguage, string, string]> = [
        ["en", "My child, Rahul, your 10th house Jupiter transit supports a promotion.", "My child"],
        ["hi", "प्रिय वत्स, राहुल जी, आपकी कुंडली में कर्म भाव मजबूत है।", "प्रिय वत्स"],
        ["te", "నాయనా, రాహుల్ గారు, మీ దశమ స్థానం శుభప్రదంగా ఉంది.", "నాయనా"],
        ["ta", "அன்புக் குழந்தாய், ராகுல், உங்கள் ஜாதகத்தில் பத்தாம் வீடு வலுவாக உள்ளது.", "குழந்தாய்"],
        ["ta", "ம்குழந்தை, ராகுல், உங்கள் ஜாதகம் சிறப்பாக உள்ளது.", "குழந்தாய்"],
        ["ml", "മക്കളേ, രാഹുൽ, നിങ്ങളുടെ പത്താം ഭാവം ശക്തമാണ്.", "മക്കളേ"],
        ["ml", "മകവുമേ, രാഹുൽ, നിങ്ങളുടെ ജാതകം മികച്ചതാണ്.", "മകളേ"],
        ["mr", "बाळा, राहुल जी, आपल्या कुंडलीत दशम स्थान बलवान आहे.", "बाळा"]
      ];

      for (const [lang, raw, bannedVocative] of langsAndVocatives) {
        const res = guardAndCleanGeminiScript(raw, lang);
        expect(res.ok).toBe(true);
        expect(res.sanitized).not.toContain(bannedVocative);
      }
    });
  });

  describe("3. Live 10-turn Kannada session reaches GenAI with zero mango/Maguve repeats", () => {
    it("routes 10 sequential Kannada turns (including 'why delayed' & 'short trip' & remedies) to GenAI cleanly", async () => {
      const session = makeSession();
      const history: AskGeminiChatTurn[] = [];

      const questions = [
        "ನನ್ನ ವೃತ್ತಿ ಜೀವನ ಮತ್ತು ಗ್ರೋತ್ ಹೇಗಿದೆ?",
        "ಈಗ ನಾನು ಬೇರೆ ಕಂಪನಿಗೆ ಜಾಬ್ ಸ್ವಿಚ್ ಮಾಡಬಹುದಾ?",
        "ಸಂಬಳ ಹೆಚ್ಚಳ ಯಾವಾಗ ಆಗುತ್ತದೆ?",
        "ನನ್ನ ಮದುವೆ ಯಾವಾಗ ಆಗುತ್ತದೆ?",
        "ಮದುವೆ ಯಾಕೆ ವಿಳಂಬ ಆಗುತ್ತಿದೆ?",
        "ನಾನು ೨ ವಾರದ ವರ್ಕ್ ಟ್ರಿಪ್ ಗೆ ಅಮೆರಿಕಕ್ಕೆ ಹೋಗಬಹುದಾ?",
        "ನನ್ನ ತಂದೆ-ತಾಯಿ ಆರೋಗ್ಯದ ಬಗ್ಗೆ ಗಮನಿಸಬೇಕಾದ ಅಂಶ ಏನು?",
        "ಮನೆಯ ವಾಸ್ತು ಅಥವಾ ಮಾನಸಿಕ ಶಾಂತಿಗೆ ಸರಳ ದೈನಂದಿನ ಪರಿಹಾರ ಏನು?",
        "ನಾನು ಹೊಸದಾಗಿ ಸೈಡ್ ಬಿಸಿನೆಸ್ ಶುರು ಮಾಡಬಹುದಾ?",
        "ಮುಂದಿನ ೬ ತಿಂಗಳ ಒಟ್ಟು ಸಲಹೆ ಏನು?"
      ];

      const mockReplies = [
        "ಕಾವ್ಯ ಅವರೇ, ನಿಮ್ಮ ಜನ್ಮ ಲಗ್ನ ಮತ್ತು ೧೦ನೇ ಕರ್ಮ ಭಾವವು ತಾಂತ್ರಿಕ ಹಾಗೂ ಆಧುನಿಕ ಕ್ಷೇತ್ರಗಳಲ್ಲಿ ಉತ್ತಮ ಬೆಳವಣಿಗೆಯನ್ನು ತೋರಿಸುತ್ತದೆ. ಪ್ರಸ್ತುತ ಬುಧ-ಶುಕ್ರರ ಸಂಚಾರದಿಂದ ಕಚೇರಿಯಲ್ಲಿ ನಿಮ್ಮ ಕೌಶಲ್ಯಕ್ಕೆ ಮೆಚ್ಚುಗೆ ಸಿಗಲಿದೆ. ನಿಮ್ಮ ಕೆಲಸದ ಶಿಸ್ತನ್ನು ಹೀಗೆಯೇ ಮುಂದುವರಿಸಿ.",
        "ಹೌದು ಕಾವ್ಯ ಅವರೇ, ಬದಲಾವಣೆಗೆ ಈಗಿನ ಗ್ರಹಗತಿ ಸಾಕಷ್ಟು ಸಹಕಾರಿಯಾಗಿದೆ. ಪ್ರಾಜೆಕ್ಟ್ ಹಸ್ತಾಂತರದ ಸಮಯದಲ್ಲಿ ಸ್ಪಷ್ಟ ಸಂವಹನ ಇಟ್ಟುಕೊಂಡು ಆಫರ್ ಪತ್ರವನ್ನು ಪರಿಶೀಲಿಸಿ ಮುಂದುವರಿಯಿರಿ. ಮುಂದಿನ ೩ ತಿಂಗಳ ಒಳಗೆ ಹೊಸ ಅವಕಾಶ ಕೈಗೂಡಲಿದೆ.",
        "ಕಾವ್ಯ ಅವರೇ, ಧನ ಸ್ಥಾನವಾದ ೨ನೇ ಮನೆ ಹಾಗೂ ಲಾಭ ಸ್ಥಾನದ ಅಧಿಪತಿಗಳ ಸ್ಥಿತಿ ಗಮನಿಸಿದರೆ, ಈ ವರ್ಷಾಂತ್ಯದ ಸುಮಾರಿಗೆ ವೇತನ ಹೆಚ್ಚಳ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣುತ್ತಿದೆ. ನಿಮ್ಮ ಜವಾಬ್ದಾರಿಗಳನ್ನು ದಾಖಲಿಸಿಕೊಂಡು ನೇರವಾಗಿ ಮಾತುಕತೆ ನಡೆಸಿ.",
        "ನಿಮ್ಮ ೭ನೇ ಕಳತ್ರ ಭಾವದಲ್ಲಿ ಗುರು ದೃಷ್ಟಿ ಸಕ್ರಿಯವಾಗುತ್ತಿರುವುದರಿಂದ, ಕಾವ್ಯ ಅವರೇ, ಮುಂದಿನ ೧೦ ರಿಂದ ೧೪ ತಿಂಗಳೊಳಗೆ ನಿಮ್ಮ ಮನಸ್ಸಿಗೆ ಒಪ್ಪುವ ಸಂಗಾತಿ ಸಿಗುವ ಯೋಗವಿದೆ. ಕುಟುಂಬದ ಹಿರಿಯರ ಮೂಲಕ ಒಳ್ಳೆಯ ಪ್ರಸ್ತಾಪ ಬರಲಿದೆ.",
        "ಕಾವ್ಯ ಅವರೇ, ಶನಿಯ ಮಂದಗತಿಯ ದೃಷ್ಟಿ ಹಾಗೂ ನಿಮ್ಮ ೭ನೇ ಭಾವದ ಕೆಲವು ಸೂಕ್ಷ್ಮ ಸ್ಥಿತಿಗಳಿಂದಾಗಿ ಸಂಬಂಧ ಅಂತಿಮಗೊಳ್ಳಲು ಸ್ವಲ್ಪ ಹೆಚ್ಚಿನ ಸಮಯ ಹಿಡಿದಿದೆ. ಇದು ನಿಮ್ಮ ಭವಿಷ್ಯದ ಹೊಂದಾಣಿಕೆ ಗಟ್ಟಿಯಾಗಲು ನಡೆಯುತ್ತಿರುವ ಸಹಜ ಗ್ರಹ ಪ್ರಕ್ರಿಯೆ ಅಷ್ಟೇ. ಅನಗತ್ಯ ಆತಂಕ ಬೇಡ.",
        "ಖಂಡಿತ ಹೋಗಬಹುದು ಕಾವ್ಯ ಅವರೇ, ೯ನೇ ಹಾಗೂ ೧೨ನೇ ಮನೆಯ ಅಲ್ಪಾವಧಿ ಪ್ರಯಾಣ ಯೋಗವು ಕೆಲಸದ ಪ್ರವಾಸಕ್ಕೆ ಅನುಕೂಲಕರವಾಗಿದೆ. ಆರೋಗ್ಯ ಮತ್ತು ದಾಖಲೆಗಳ ಕಡೆ ಸಣ್ಣ ಜಾಗ್ರತೆ ವಹಿಸಿದರೆ ಅಮೆರಿಕ ಟ್ರಿಪ್ ಯಶಸ್ವಿಯಾಗಲಿದೆ.",
        "ಕಾವ್ಯ ಅವರೇ, ೪ನೇ ಹಾಗೂ ೯ನೇ ಭಾವದ ಆಧಾರದ ಮೇಲೆ ತಂದೆ-ತಾಯಿಯ ನಿಯಮಿತ ವೈದ್ಯಕೀಯ ತಪಾಸಣೆ ಹಾಗೂ ರಕ್ತದೊತ್ತಡದ ಕಡೆ ಗಮನ ಕೊಡುವುದು ಒಳಿತು. ಮನೆಯಲ್ಲಿ ಶಾಂತ ವಾತಾವರಣವಿರುವಂತೆ ನೋಡಿಕೊಳ್ಳಿ.",
        "ಬಹಳ ಸರಳವಾಗಿದೆ ಕಾವ್ಯ ಅವರೇ, ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ ಎದ್ದ ತಕ್ಷಣ ೫ ನಿಮಿಷ ಮೌನ ಧ್ಯಾನ ಮಾಡಿ, ತುಳಸಿ ಕಟ್ಟೆಯ ಬಳಿ ದೀಪ ಹಚ್ಚಿ ಸಂಕಲ್ಪ ಮಾಡಿದರೆ ಮನಸ್ಸಿಗೆ ತಕ್ಷಣ ನೆಮ್ಮದಿ ಸಿಗುತ್ತದೆ.",
        "ಕಾವ್ಯ ಅವರೇ, ಈಗಿರುವ ಪೂರ್ಣಾವಧಿ ಕೆಲಸದ ಜೊತೆಗೆ ಒಬ್ಬರೇ ಸ್ವತಂತ್ರವಾಗಿ ಸಣ್ಣ ಮಟ್ಟದಲ್ಲಿ ಆರಂಭಿಸಬಹುದು. ಆದರೆ ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ೫೦-೫೦ ಪಾಲುದಾರಿಕೆಯ ವ್ಯವಹಾರಕ್ಕೆ ಕೈಹಾಕಬೇಡಿ.",
        "ಮುಂದಿನ ೬ ತಿಂಗಳು ನಿಮಗೆ ಸ್ಪಷ್ಟ ನಿರ್ಧಾರ ಮತ್ತು ಸ್ಥಿರತೆಯ ಕಾಲವಾಗಿದೆ ಕಾವ್ಯ ಅವರೇ. ಹೊಸ ಕೌಶಲ್ಯಗಳನ್ನು ಕಲಿತು ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಮುಂದಡಿ ಇಡಿ, ಒಳಿತಾಗಲಿದೆ."
      ];

      let genAiCallIdx = 0;
      mockGenerateContent.mockImplementation(async () => {
        const text = mockReplies[genAiCallIdx] || mockReplies[mockReplies.length - 1];
        genAiCallIdx += 1;
        return { response: { text: () => text } };
      });

      const returnedResponses: string[] = [];

      for (let i = 0; i < questions.length; i++) {
        const res = await generateConsultationAnswer({
          session,
          userQuestion: questions[i],
          conversationHistory: [...history],
          isSubsequentQuestion: i > 0,
          questionIndex: i,
          apiKey: "mock-live-gemini-key"
        });

        expect(res.fullText).not.toMatch(/ಮಗುವೇ|ಮಕ್ಕಳೇ|My child|Dear child/);
        expect(res.fullText).not.toMatch(/ಮಾವಿನ|mango|ಮರದಲ್ಲೇ.*ಹಣ್ಣು|blossom/i);

        returnedResponses.push(res.fullText);
        history.push({ role: "user", text: questions[i] });
        history.push({ role: "model", text: res.fullText });
      }

      // Every non-intercepted turn genuinely went through GenAI rather than falling back to hardcoded templates
      expect(mockGenerateContent.mock.calls.length).toBeGreaterThanOrEqual(8);

      // Every multi-turn request sent to GenAI must keep contents[0].role === "user" and carry anti-repetition instructions
      for (const call of mockGenerateContent.mock.calls) {
        const arg = call[0];
        if (typeof arg !== "string" && Array.isArray(arg?.contents)) {
          expect(arg.contents[0].role).toBe("user");
          const lastUserText = arg.contents[arg.contents.length - 1].parts[0].text as string;
          expect(lastUserText).toContain("ಕಾವ್ಯ");
          expect(lastUserText).toContain("LIVE FACE-TO-FACE SESSION");
          expect(lastUserText).toMatch(/ಮಗುವೇ/); // explicit ban instruction in prompt
        }
      }

      // All 10 answers delivered to the user are genuinely distinct
      expect(new Set(returnedResponses).size).toBe(10);
    });
  });

  describe("4. Offline deterministic fallbacks also stay free of 'Maguve' and mango clichés", () => {
    it("produces clean Kannada & English fallbacks across all major domains", async () => {
      const knSession = makeSession({ name: "ರಮೇಶ್", language: "kn" });
      const enSession = makeSession({ id: "session-variety-en-1", name: "Ananya", language: "en" });

      const knQuestions = [
        "ನನ್ನ ಜೀವನದಲ್ಲಿ ಮುಂದಿನ ದಿನಗಳು ಹೇಗಿರುತ್ತವೆ?",
        "ನನ್ನ ಮದುವೆ ಯಾವಾಗ ಆಗುತ್ತದೆ?",
        "ವಿದೇಶದಲ್ಲಿ ಶಾಶ್ವತವಾಗಿ ನೆಲೆಸುವ ಯೋಗ ಇದೆಯಾ?",
        "ಸ್ವಂತ ಮನೆ ಅಥವಾ ಜಮೀನು ಖರೀದಿ ಯೋಗ ಇದೆಯಾ?",
        "ನಾನು ಕೆಲಸ ಬಿಟ್ಟು ಸ್ವಂತ ವ್ಯಾಪಾರ ಮಾಡಬಹುದಾ?",
        "ಹಳೆಯ ಸಾಲ ಯಾವಾಗ ತೀರುತ್ತದೆ?",
        "ನನ್ನ ಆರೋಗ್ಯದ ಸ್ಥಿತಿ ಹೇಗಿದೆ?"
      ];

      for (let i = 0; i < knQuestions.length; i++) {
        const res = await generateConsultationAnswer({
          session: knSession,
          userQuestion: knQuestions[i],
          isSubsequentQuestion: i > 0,
          questionIndex: i,
          apiKey: ""
        });
        expect(res.fullText).not.toMatch(/ಮಗುವೇ|ಮಕ್ಕಳೇ|ನಾಯನಾ/);
        expect(res.fullText).not.toMatch(/ಮಾವಿನ|ಹಣ್ಣು.*ಮಾಗಿ|ಮರದಲ್ಲೇ|ತಳಪಾಯ|ಸಸಿ/i);
      }

      const enQuestions = [
        "How is my career trajectory over the next two years?",
        "Should I start my own business or continue in a job?",
        "When will my existing debt clear?",
        "How is my health and vitality?"
      ];

      for (let i = 0; i < enQuestions.length; i++) {
        const res = await generateConsultationAnswer({
          session: enSession,
          userQuestion: enQuestions[i],
          isSubsequentQuestion: i > 0,
          questionIndex: i,
          apiKey: ""
        });
        expect(res.fullText).not.toMatch(/\bMy child\b|\bMy dear child\b|\bDear child\b/i);
        expect(res.fullText).not.toMatch(/mango|sapling|blossom|deepening a home's pillars/i);
      }
    });
  });
});
