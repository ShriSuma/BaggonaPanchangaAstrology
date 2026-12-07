import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";

const mockCreateConsultationSession = vi.fn();
const mockGetConsultationSession = vi.fn();
const mockListRecentConsultationSessions = vi.fn();
const mockGetConsultationTelemetry = vi.fn();

vi.mock("../services/firebase", () => ({
  firestore: null,
  firebaseAuth: null,
  app: null
}));

vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn(async () => "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")
  }
}));

vi.mock("../stores/appStore", () => ({
  useAppStore: (selector?: (s: any) => any) => {
    const state = { geminiApiKey: "", language: "en", user: { role: "master_admin" } };
    return selector ? selector(state) : state;
  }
}));

vi.mock("../stores/kundliViewerStore", () => ({
  useKundliViewerStore: (selector?: (s: any) => any) => {
    const state = { session: null, draftInput: null };
    return selector ? selector(state) : state;
  }
}));

vi.mock("../services/locationApi", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/locationApi")>();
  return {
    ...actual,
    resolvePlaceOrPincode: vi.fn(async (q: string) => ({
      placeName: q,
      lat: q.toLowerCase().includes("mumbai") ? 19.076 : 14.5479,
      lng: q.toLowerCase().includes("mumbai") ? 72.8777 : 74.3188,
      pincode: q.toLowerCase().includes("mumbai") ? "400001" : "581326"
    }))
  };
});

vi.mock("../features/hotelSecret/antarangaService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../features/hotelSecret/antarangaService")>();
  return {
    ...actual,
    generateHotelOrderId: vi.fn(() => "BGN_TEST_ORD"),
    launchRazorpayCheckoutForOrder: vi.fn(async () => ({
      verified: true,
      configured: true,
      cancelled: false,
      transactionId: "pay_mock_verified"
    }))
  };
});

vi.mock("../features/consultation/consultationDbService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../features/consultation/consultationDbService")>();
  return {
    ...actual,
    createConsultationSession: (...args: any[]) => mockCreateConsultationSession(...args),
    getConsultationSession: (...args: any[]) => mockGetConsultationSession(...args),
    listRecentConsultationSessions: (...args: any[]) => mockListRecentConsultationSessions(...args),
    getConsultationTelemetry: (...args: any[]) => mockGetConsultationTelemetry(...args)
  };
});

vi.mock("../features/consultation/consultationPanchangaService", () => ({
  computeDevoteePanchangaProfile: vi.fn(async (s: any) => ({
    name: s.name,
    devoteeName: s.name,
    dob: s.dob,
    tob: s.tob,
    place: s.place,
    lat: s.lat ?? 14.5479,
    lng: s.lng ?? 74.3188,
    timezone: 5.5,
    language: s.language || "en",
    samvatsara: "Krodhi",
    ayana: "Uttarayana",
    rutu: "Vasanta",
    masa: "Vaishakha",
    paksha: "Shukla",
    tithi: "Tritiya",
    tithiNumber: 3,
    nakshatra: "Rohini",
    pada: 2,
    rashi: "Vrishabha",
    rashiLord: "Shukra",
    lagna: "Karka",
    lagnaLord: "Chandra",
    suryaRashi: "Mesha",
    vara: "Somavara",
    yoga: "Siddha",
    karana: "Taitila",
    mahadashaLord: "Chandra",
    mahadashaYearsRemaining: 6,
    antardashaLord: "Mangala",
    karmicKeywords: ["Prosperity"],
    fourPadas: [
      { id: "lagna", title: "Lagna", rashi: "Karka", lord: "Chandra", deity: "Shiva", insight: "Insight" },
      { id: "chandra", title: "Chandra", rashi: "Vrishabha", lord: "Shukra", deity: "Devi", insight: "Insight" },
      { id: "nakshatra", title: "Nakshatra", rashi: "Rohini", lord: "Chandra", deity: "Brahma", insight: "Insight" },
      { id: "dasha", title: "Dasha", rashi: "Chandra", lord: "Chandra", deity: "Vishnu", insight: "Insight" }
    ],
    ageYears: 30,
    lifeStage: "career_establishment",
    labels: {
      patrikaTitle: "Janma Patrika",
      patrikaSubtitle: "Birth Chart Summary",
      toggleViewShow: "Show Patrika",
      toggleViewHide: "Hide Patrika",
      lagnaLabel: "Lagna",
      rashiLabel: "Rashi",
      nakshatraLabel: "Nakshatra",
      dashaLabel: "Dasha",
      samvatsaraLabel: "Samvatsara",
      tithiVaraLabel: "Tithi / Vara",
      startCta: "Start Consultation",
      karmicHighlightsTitle: "Highlights",
      genderOptionalHint: "Optional"
    }
  }))
}));

import ConsultationGeneratorPage from "../features/consultation/ConsultationGeneratorPage";
import ConsultationChatPage from "../features/consultation/ConsultationChatPage";
import { encodeSecureConsultationToken } from "../features/consultation/consultationDbService";

describe("Family 2-Link Generation, VIP Entitlement & Unknown-Time Booking", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    window.history.replaceState({}, "", "/");
    mockListRecentConsultationSessions.mockResolvedValue([]);
    mockGetConsultationTelemetry.mockResolvedValue({
      totalSessions: 0,
      activeCount: 0,
      expiredCount: 0,
      pendingCount: 0,
      paidLinksCount: 0,
      totalRevenueInr: 0,
      pdfDownloadedCount: 0,
      pdfConvertedCount: 0,
      pdfConversionRate: 0,
      averageRating: 5,
      totalReviews: 0,
      topQuestions: [],
      recentReviews: [],
      packageBreakdown: {
        consult_250: { count: 0, revenueInr: 0 },
        consult_vip_499: { count: 0, revenueInr: 0 },
        consult_family2_399: { count: 0, revenueInr: 0 },
        trial_or_free: { count: 0, revenueInr: 0 },
        extensionsCount: 0
      }
    });
  });

  it("1. ConsultationGeneratorPage fetches recent sessions once on mount and generates 2 distinct links for consult_family2_399", async () => {
    let counter = 0;
    mockCreateConsultationSession.mockImplementation(async (input: any) => {
      counter += 1;
      return {
        id: `bgn_fam_${counter}`,
        name: input.name,
        dob: input.dob,
        tob: input.tob,
        place: input.place,
        lat: input.lat ?? 14.5479,
        lng: input.lng ?? 74.3188,
        timezone: input.timezone ?? 5.5,
        language: input.language || "kn",
        status: "pending_start",
        packageTier: input.packageTier,
        amountInr: input.amountInr,
        messages: [],
        createdAt: new Date().toISOString()
      };
    });

    render(<ConsultationGeneratorPage />);

    await waitFor(() => {
      expect(mockListRecentConsultationSessions).toHaveBeenCalledTimes(1);
    });

    const nameInput = screen.getByPlaceholderText(/Pramod Kodagi/i);
    fireEvent.change(nameInput, { target: { value: "Suresh Bhat" } });

    fireEvent.click(screen.getByTestId("package-tier-consult_family2_399"));
    fireEvent.change(screen.getByLabelText(/Order Ref/i), {
      target: { value: "ord_fam2_399_test" }
    });

    const submitBtn = screen.getByRole("button", { name: /ಲಿಂಕ್ ರಚಿಸಿ/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockCreateConsultationSession).toHaveBeenCalledTimes(2);
      expect(screen.getByTestId("generator-second-family-link")).toBeInTheDocument();
    });

    expect(mockCreateConsultationSession.mock.calls[0][0].packageTier).toBe("family");
    expect(mockCreateConsultationSession.mock.calls[0][0].amountInr).toBe(399);
    expect(mockCreateConsultationSession.mock.calls[1][0].packageTier).toBe("family");
    expect(mockCreateConsultationSession.mock.calls[1][0].amountInr).toBe(0);
    expect(screen.getByText(/Download QR PNG/i)).toBeInTheDocument();
  });

  it("2. ConsultationChatPage shows VIP ₹499 included badge with csid & vip=1 in upgrade-sampoorna-link", async () => {
    const vipSession = {
      id: "bgn_vip_1001",
      name: "Meera Kulkarni",
      dob: "1991-03-11",
      tob: "08:15",
      place: "Gokarna",
      lat: 14.5479,
      lng: 74.3188,
      timezone: 5.5,
      language: "en" as const,
      gender: "female" as const,
      status: "expired" as const,
      packageTier: "vip" as const,
      paymentStatus: "paid" as const,
      amountInr: 499,
      durationMinutes: 20,
      graceDeleteMinutes: 360,
      startedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      expiresAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      deleteAt: new Date(Date.now() + 300 * 60 * 1000).toISOString(),
      messages: [
        {
          id: "w1",
          role: "astrologer" as const,
          sender: "astrologer" as const,
          text: "Welcome to Baggona Panchanga VIP.",
          timestamp: new Date(Date.now() - 24 * 60 * 1000).toISOString()
        }
      ],
      createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString()
    };

    mockGetConsultationSession.mockResolvedValue(vipSession);
    const vipToken = encodeSecureConsultationToken("bgn_vip_1001", {
      gender: "female",
      packageTier: "vip"
    });
    window.history.replaceState(
      {},
      "",
      `/consultation?id=${encodeURIComponent(vipToken)}&session=bgn_vip_1001`
    );

    render(<ConsultationChatPage />);

    const link = await screen.findByTestId("upgrade-sampoorna-link");
    const href = link.getAttribute("href") || "";
    expect(href).toContain("mode=pdf");
    expect(href).toContain("vip=1");
    expect(href).toContain("csid=bgn_vip_1001");
    expect(link.textContent).toContain("Included in VIP");
  });

  it("3. Self-serve booking resolves city coordinates & honors Unknown Birth Time toggle", async () => {
    mockCreateConsultationSession.mockImplementation(async (input: any) => ({
      id: "bgn_self_mumbai",
      ...input,
      status: "pending_start",
      durationMinutes: 20,
      graceDeleteMinutes: 360,
      messages: [],
      createdAt: new Date().toISOString()
    }));

    window.history.replaceState({}, "", "/consultation?lang=en");
    render(<ConsultationChatPage />);

    await screen.findByTestId("self-serve-booking-funnel");
    const nameInput = screen.getByLabelText(/Full Name/i);
    fireEvent.change(nameInput, { target: { value: "Rohan Desai" } });

    const placeInput = screen.getByLabelText(/Place of Birth/i);
    fireEvent.change(placeInput, { target: { value: "Mumbai" } });

    const unknownCheckbox = screen.getByRole("checkbox");
    fireEvent.click(unknownCheckbox);

    const payBtn = screen.getByTestId("self-serve-submit-btn");
    fireEvent.click(payBtn);

    await waitFor(() => {
      expect(mockCreateConsultationSession).toHaveBeenCalledTimes(1);
    });

    const payload = mockCreateConsultationSession.mock.calls[0][0];
    expect(payload.tob).toBe("12:00");
    expect(payload.lat).toBeCloseTo(19.076, 2);
    expect(payload.lng).toBeCloseTo(72.8777, 2);
    expect(payload.timezone).toBe(5.5);
  });
});
