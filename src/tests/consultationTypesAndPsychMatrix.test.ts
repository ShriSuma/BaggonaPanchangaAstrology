import { describe, it, expect, beforeEach, vi } from "vitest";

const { generateContentMock, getGenerativeModelMock } = vi.hoisted(() => {
  const generateContentMock = vi.fn(async () => ({
    response: {
      text: () => "ನನ್ನ ಮದುವೆ ಮತ್ತು ಉದ್ಯೋಗ ಯೋಗ ಯಾವಾಗ ಕೂಡಿಬರುತ್ತದೆ?"
    }
  }));
  const getGenerativeModelMock = vi.fn(() => ({
    generateContent: generateContentMock
  }));
  return { generateContentMock, getGenerativeModelMock };
});

vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: getGenerativeModelMock
  }))
}));

import {
  CONSULTATION_LANGUAGES,
  CONSULTATION_CHAT_UI_I18N,
  normalizeConsultationGender,
  resolveAgePsychologyProfile,
  getInitialPriestGreeting,
  getLocalizedQuickFaqChips,
  getContextualFollowupChips,
  buildConsultationWhatsAppInvite,
  type ConsultationLanguage,
  type AgeBracketId
} from "../features/consultation/consultationTypes";
import {
  createConsultationSession,
  getConsultationSession,
  updateDevoteeContact,
  startConsultationTimer,
  encodeSecureConsultationToken,
  decodeSecureConsultationToken,
  extendConsultationPaidMinutes,
  grantLastMinuteGraceExtension
} from "../features/consultation/consultationDbService";
import { refineSpokenConsultationQuestion } from "../features/consultation/consultationSpeechService";

const ALL_LANGS: ConsultationLanguage[] = ["kn", "en", "hi", "te", "ta", "ml", "mr"];

describe("Consultation Types, 10-Bracket Age × Gender Psychology Matrix, DB & Speech Refiner", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  describe("1. ConsultationGender Normalization", () => {
    it("normalizes multilingual, abbreviated, and unknown gender values cleanly", () => {
      expect(normalizeConsultationGender("Male")).toBe("male");
      expect(normalizeConsultationGender("m")).toBe("male");
      expect(normalizeConsultationGender("ಪುರುಷ")).toBe("male");
      expect(normalizeConsultationGender("पुरुष")).toBe("male");

      expect(normalizeConsultationGender("Female")).toBe("female");
      expect(normalizeConsultationGender("f")).toBe("female");
      expect(normalizeConsultationGender("ಸ್ತ್ರೀ")).toBe("female");
      expect(normalizeConsultationGender("महिला")).toBe("female");

      expect(normalizeConsultationGender("Other")).toBe("other");
      expect(normalizeConsultationGender("non-binary")).toBe("other");

      expect(normalizeConsultationGender(undefined)).toBe("unspecified");
      expect(normalizeConsultationGender("")).toBe("unspecified");
      expect(normalizeConsultationGender("unknown")).toBe("unspecified");
    });
  });

  describe("2. 10-Bracket Age × Gender Psychology Matrix", () => {
    const bracketSamples: Array<{ age: number; expected: AgeBracketId; isChild: boolean; isMinor: boolean }> = [
      { age: 0, expected: "infant_0_1", isChild: true, isMinor: true },
      { age: 5, expected: "early_child_2_7", isChild: true, isMinor: true },
      { age: 10, expected: "tween_8_12", isChild: true, isMinor: true },
      { age: 15, expected: "adolescent_13_17", isChild: false, isMinor: true },
      { age: 21, expected: "young_adult_18_24", isChild: false, isMinor: false },
      { age: 27, expected: "late_20s_25_29", isChild: false, isMinor: false },
      { age: 32, expected: "early_30s_30_34", isChild: false, isMinor: false },
      { age: 37, expected: "late_30s_35_39", isChild: false, isMinor: false },
      { age: 50, expected: "midlife_40_59", isChild: false, isMinor: false },
      { age: 68, expected: "senior_60_plus", isChild: false, isMinor: false }
    ];

    it("resolves all 10 age brackets and ensures no baby badge is shown for teens or adults", () => {
      for (const sample of bracketSamples) {
        const profile = resolveAgePsychologyProfile(sample.age, "female");
        expect(profile.bracketId).toBe(sample.expected);
        expect(profile.isChildBracket).toBe(sample.isChild);
        expect(profile.isMinor).toBe(sample.isMinor);

        for (const lang of ALL_LANGS) {
          const badge = profile.localizedBadgeLabel[lang];
          expect(badge).toBeTruthy();
          if (!sample.isChild) {
            expect(badge).not.toContain("👶");
          }
          if (lang !== "kn") {
            expect(/[\u0C80-\u0CFF]/.test(badge)).toBe(false);
          }
        }
      }
    });

    it("switches speakerMode between teen_direct (1st person) and parent_proxy (3rd person) for ages 13-17", () => {
      const teenDirect = resolveAgePsychologyProfile(
        16,
        "female",
        "I am stressed about my board exams and my career stream"
      );
      expect(teenDirect.speakerMode).toBe("teen_direct");

      const parentProxy = resolveAgePsychologyProfile(
        16,
        "male",
        "How will my son perform in his 10th board exams?"
      );
      expect(parentProxy.speakerMode).toBe("parent_proxy");

      const childProxy = resolveAgePsychologyProfile(9, "female", "I want to know about studies");
      expect(childProxy.speakerMode).toBe("parent_proxy");

      const adultSelf = resolveAgePsychologyProfile(29, "male", "When will I get promoted?");
      expect(adultSelf.speakerMode).toBe("self");
    });

    it("applies authentic Jyotish Karakas and neutral grammatical guidance per gender", () => {
      const female = resolveAgePsychologyProfile(28, "female");
      expect(female.genderLens.marriageKarakaFocus).toContain("Jupiter");
      expect(female.genderLens.grammaticalHonorificGuidance.hi).toContain("स्त्रीलिंग");

      const male = resolveAgePsychologyProfile(28, "male");
      expect(male.genderLens.marriageKarakaFocus).toContain("Venus");
      expect(male.genderLens.grammaticalHonorificGuidance.hi).toContain("पुल्लिंग");

      const unspecified = resolveAgePsychologyProfile(52, "unspecified");
      expect(unspecified.genderLens.marriageKarakaFocus).toContain("Venus");
      expect(unspecified.genderLens.marriageKarakaFocus).toContain("Jupiter");
      expect(unspecified.genderLens.grammaticalHonorificGuidance.hi).toContain("लिंग-तटस्थ");
      expect(unspecified.forbiddenTopics).toContain("unsolicited pregnancy/fertility pressure");
    });

    it("detects emotional drivers accurately across question triggers", () => {
      expect(resolveAgePsychologyProfile(31, "male", "I am terrified and urgent crisis").emotionalDriver).toBe(
        "URGENCY_PANIC"
      );
      expect(
        resolveAgePsychologyProfile(27, "female", "All my friends got married, I feel left behind").emotionalDriver
      ).toBe("COMPARISON_SHAME");
      expect(
        resolveAgePsychologyProfile(38, "male", "I feel exhausted and stuck in burnout at office").emotionalDriver
      ).toBe("SILENT_BURNOUT");
      expect(
        resolveAgePsychologyProfile(33, "female", "I feel guilty about a private bedroom secret").emotionalDriver
      ).toBe("GUILT_TABOO");
      expect(
        resolveAgePsychologyProfile(29, "other", "I am confused between two job offers").emotionalDriver
      ).toBe("DECISION_PARALYSIS");
    });
  });

  describe("3. Personalized Chart-Hook Greeting & 10-Bracket / Follow-up Chips", () => {
    it("generates chart-aware conversational greetings across all 7 languages without child vocatives", () => {
      for (const lang of ALL_LANGS) {
        const hookGreeting = getInitialPriestGreeting(lang, "Ananya Rao", {
          lagna: "Simha",
          moonRashi: "Vrishabha",
          nakshatra: "Rohini",
          currentDasha: "Guru Mahadasha",
          ageYears: 31,
          gender: "female"
        });
        expect(hookGreeting.length).toBeGreaterThan(80);
        expect(hookGreeting).not.toMatch(/ಮಗುವೇ|ಮಕ್ಕಳೇ|My child|Dear child|वत्स|నా బిడ్డా|குழந்தாய்|മക്കളേ|बाळा/);
        if (lang !== "kn") {
          expect(/[\u0C80-\u0CFF]/.test(hookGreeting)).toBe(false);
        }
      }
    });

    it("filters age-inappropriate chips for minors, 50+ adults, and covers all contextual domains", () => {
      for (const lang of ALL_LANGS) {
        const teenChips = getLocalizedQuickFaqChips(lang, 15, "female");
        expect(teenChips.some((c) => c.label.includes("💎"))).toBe(true);
        expect(teenChips.some((c) => c.label.includes("🎨"))).toBe(true);
        const teenJoined = teenChips.map((c) => `${c.label} ${c.question}`).join(" ");
        expect(teenJoined).not.toMatch(/love marriage|bedroom harmony|Santhana Gopala|ಮದುವೆ|विवाह|వివాహం|திருமண/i);

        const midlifeChips = getLocalizedQuickFaqChips(lang, 52, "female");
        const midlifeJoined = midlifeChips.map((c) => `${c.label} ${c.question}`).join(" ");
        expect(midlifeJoined).not.toMatch(/Santhana Gopala|progeny|conception|ಸಂತಾನ ಪ್ರಾಪ್ತಿ|ಸಂತಾನ ಭಾಗ್ಯ|संतान प्राप्ति/i);
      }

      const domains = ["CAREER", "MARRIAGE", "FINANCE", "EDUCATION", "ABROAD", "PROPERTY", "LEGAL", "SANTHANA", "HEALTH"];
      for (const dom of domains) {
        for (const lang of ALL_LANGS) {
          const followups = getContextualFollowupChips(dom, lang, 30, "female");
          expect(followups.length).toBe(3);
          if (lang !== "kn") {
            expect(/[\u0C80-\u0CFF]/.test(JSON.stringify(followups))).toBe(false);
          }
        }
      }

      // Teen career follow-up must exclude marriage suggestion
      const teenFollowups = getContextualFollowupChips("CAREER", "en", 16, "male");
      expect(teenFollowups.some((c) => /marriage/i.test(c.question))).toBe(false);
    });

    it("verifies all new CONSULTATION_CHAT_UI_I18N keys & buildConsultationWhatsAppInvite across 7 languages", () => {
      const requiredNewKeys = [
        "genderLabel",
        "genderMale",
        "genderFemale",
        "genderOther",
        "genderUnspecified",
        "genderOptionalHint",
        "hearWelcomeVoice",
        "welcomeVoicePlaying",
        "pauseAudio",
        "resumeAudio",
        "autoPlayReplies",
        "confirmVoiceQuestion",
        "topUp10MinCta",
        "topUp10MinDesc",
        "bookFamilyPackCta",
        "upgradeSampoornaCta",
        "bookGokarnaSevaCta",
        "selfServeTitle",
        "selfServeTrialCta",
        "selfServePayCta"
      ] as const;

      for (const lang of CONSULTATION_LANGUAGES) {
        const ui = CONSULTATION_CHAT_UI_I18N[lang.code];
        for (const key of requiredNewKeys) {
          const val = ui[key];
          expect(val, `${lang.code}.${key}`).toBeTruthy();
          if (lang.code !== "kn") {
            expect(/[\u0C80-\u0CFF]/.test(val!), `Kannada leaked into ${lang.code}.${key}`).toBe(false);
          }
        }

        const stdInvite = buildConsultationWhatsAppInvite({
          lang: lang.code,
          devoteeName: "Kavya",
          link: "https://baggona.app/consultation?id=abc"
        });
        expect(stdInvite).toContain("9972339362");
        expect(stdInvite).toMatch(/20|೨೦|२०/);
        expect(stdInvite).toMatch(/6|೬|६/);

        const karmaInvite = buildConsultationWhatsAppInvite({
          lang: lang.code,
          devoteeName: "Kavya",
          link: "https://baggona.app/consultation?id=karma1",
          isKarmaMandala: true
        });
        expect(karmaInvite).toMatch(/90|೯೦|९०/);
      }
    });
  });

  describe("4. consultationDbService Gender, Token Metadata & Paid Extension", () => {
    it("persists gender & monetization fields, supports metadata tokens backward-compatibly, and handles +10 min paid top-ups", async () => {
      const created = await createConsultationSession({
        name: "Meera Kulkarni",
        dob: "1994-07-14",
        tob: "09:20",
        place: "Hubballi",
        language: "kn",
        gender: "female",
        paymentStatus: "paid",
        amountInr: 250,
        packageTier: "standard",
        razorpayOrderId: "order_test_250"
      });

      expect(created.gender).toBe("female");
      expect(created.paymentStatus).toBe("paid");
      expect(created.amountInr).toBe(250);
      expect(created.packageTier).toBe("standard");
      expect(created.paidExtensionsCount).toBe(0);
      expect(created.durationMinutes).toBe(20);
      expect(created.graceDeleteMinutes).toBe(360);

      // Update gender cleanly before contact gate, keeping hasProvidedContact false until phone/email given
      const withGenderOnly = await updateDevoteeContact(created.id, { gender: "other" });
      expect(withGenderOnly.gender).toBe("other");
      expect(withGenderOnly.hasProvidedContact).toBe(false);

      const withPhone = await updateDevoteeContact(created.id, { phone: "9876543210", gender: "female" });
      expect(withPhone.gender).toBe("female");
      expect(withPhone.hasProvidedContact).toBe(true);

      // Token backward-compatibility + optional metadata
      const legacyToken = encodeSecureConsultationToken(created.id);
      const legacyDecoded = decodeSecureConsultationToken(legacyToken);
      expect(legacyDecoded.isValid).toBe(true);
      expect(legacyDecoded.sessionId).toBe(created.id);

      const metaToken = encodeSecureConsultationToken(created.id, { gender: "female", packageTier: "vip" });
      const metaDecoded = decodeSecureConsultationToken(metaToken);
      expect(metaDecoded.isValid).toBe(true);
      expect(metaDecoded.sessionId).toBe(created.id);
      expect(metaDecoded.gender).toBe("female");
      expect(metaDecoded.packageTier).toBe("vip");

      // Start session -> advance clock 21 mins -> expires cleanly -> extend by +10 paid minutes
      vi.useFakeTimers();
      try {
        const startMs = new Date("2026-10-18T10:00:00.000Z").getTime();
        vi.setSystemTime(startMs);
        await startConsultationTimer(created.id);

        vi.setSystemTime(startMs + 21 * 60 * 1000);
        const expiredSnap = await getConsultationSession(created.id);
        expect(expiredSnap?.status).toBe("expired");

        const extended = await extendConsultationPaidMinutes(created.id, 10, {
          amountInr: 99,
          packageTier: "extension",
          razorpayOrderId: "order_ext_99"
        });
        expect(extended.status).toBe("active");
        expect(extended.durationMinutes).toBe(30);
        expect(extended.paidExtensionsCount).toBe(1);
        expect(extended.amountInr).toBe(349);
        expect(extended.graceDeleteMinutes).toBe(360);

        // Verify grantLastMinuteGraceExtension alias works identically to claimBonusMinute (+1 min)
        const plusOne = await grantLastMinuteGraceExtension(created.id);
        expect(plusOne.bonusMinuteClaimed).toBe(true);
        expect(plusOne.durationMinutes).toBe(31);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe("5. consultationSpeechService AI Refiner Upgrades", () => {
    it("invokes gemini-3.5-flash-lite for >=5 words and mixed Latin/Kanglish in regional sessions while protecting <5 words", async () => {
      // Short < 5 words skips Gemini immediately
      const shortRes = await refineSpokenConsultationQuestion({
        spokenQuestion: "When is marriage?",
        language: "en",
        apiKey: "AIzaDummyKeyForUnitTest123"
      });
      expect(shortRes).toBe("When is marriage?");
      expect(generateContentMock).not.toHaveBeenCalled();

      // >= 5 words mixed Kanglish in Kannada session now cleans into Kannada native script
      const kanglishRes = await refineSpokenConsultationQuestion({
        spokenQuestion: "Nanna maduve mattu kelasa yavaga aguttade guruji",
        language: "kn",
        apiKey: "AIzaDummyKeyForUnitTest123"
      });
      expect(getGenerativeModelMock).toHaveBeenCalledWith(
        expect.objectContaining({ model: "gemini-3.5-flash-lite" })
      );
      expect(generateContentMock).toHaveBeenCalledTimes(1);
      expect(kanglishRes).toBe("ನನ್ನ ಮದುವೆ ಮತ್ತು ಉದ್ಯೋಗ ಯೋಗ ಯಾವಾಗ ಕೂಡಿಬರುತ್ತದೆ?");
    });
  });
});
