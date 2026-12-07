import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup, act } from "@testing-library/react";

const canvasCaptureSnapshots: Array<{
  position: string;
  left: string;
  top: string;
  width: string;
  boxSizing: string;
  overflowX: string;
  childDisplay: string;
}> = [];

vi.mock("html2canvas", () => ({
  default: vi.fn(async (el: HTMLElement) => {
    const firstChild = el.firstElementChild as HTMLElement | null;
    canvasCaptureSnapshots.push({
      position: el.style.position,
      left: el.style.left,
      top: el.style.top,
      width: el.style.width,
      boxSizing: el.style.boxSizing,
      overflowX: el.style.overflowX,
      childDisplay: firstChild?.style.display || ""
    });
    const isTallSection = (firstChild?.getAttribute("data-section") || "").includes("tall");
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = isTallSection ? 3400 : 900;
    if (!Object.prototype.hasOwnProperty.call(canvas, "getContext")) {
      canvas.getContext = (() => null) as any;
    }
    canvas.toDataURL = () =>
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
    return canvas;
  })
}));

import {
  ConsultationGeneratorPage,
  buildWhatsAppShareUrl,
  computeGeneratorRevenueStats
} from "../features/consultation/ConsultationGeneratorPage";
import {
  ConsultationSessionPdfTemplate,
  isRichPrimaryVerdict,
  buildPersonalizedClosingTakeaway
} from "../components/consultation/ConsultationSessionPdfTemplate";
import { captureConsultationSessionPdf } from "../features/consultation/consultationPdfService";
import { computeDevoteePanchangaProfile } from "../features/consultation/consultationPanchangaService";
import { useAuthStore } from "../features/auth/authStore";
import { useWalletStore } from "../features/wallet/walletStore";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import * as dbService from "../features/consultation/consultationDbService";
import type {
  ConsultationLanguage,
  ConsultationSession,
  ConsultationChatMessage,
  ConsultationTelemetry
} from "../features/consultation/consultationTypes";

const ALL_LANGS: ConsultationLanguage[] = ["kn", "en", "hi", "te", "ta", "ml", "mr"];

function makeSession(
  lang: ConsultationLanguage,
  overrides: Partial<ConsultationSession> = {}
): ConsultationSession {
  return {
    id: `bgn_test_${lang}_${Math.random().toString(36).slice(2, 6)}`,
    name: lang === "en" ? "Meera Deshmukh" : "ಮೀರಾ ದೇಶಮುಖ್",
    dob: "1992-08-14",
    tob: "08:15",
    place: "Gokarna",
    lat: 14.5479,
    lng: 74.3188,
    timezone: 5.5,
    language: lang,
    gender: "female",
    paymentStatus: "paid",
    amountInr: 250,
    packageTier: "standard",
    status: "active",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 1200000).toISOString(),
    durationMinutes: 20,
    graceDeleteMinutes: 360,
    priestName: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
    priestPhone: "9972339362",
    messages: [],
    ...overrides
  };
}

describe("Consultation Generator, WhatsApp Share, Revenue Telemetry & PDF Export Upgrades", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    canvasCaptureSnapshots.length = 0;
    vi.restoreAllMocks();
    Object.defineProperty(document, "fonts", {
      value: { ready: Promise.resolve() },
      configurable: true
    });
    useKundliViewerStore.setState({ session: null, draftInput: null });
    useAuthStore.setState({
      isAuthenticated: true,
      currentUser: "baggona",
      role: "priest"
    });
  });

  afterEach(() => {
    cleanup();
  });

  describe("1. ConsultationGeneratorPage: Gender Prefill, Packages, Verified Priest Wallet & 7-Language WhatsApp", () => {
    it("prefills gender from activeKundliSession, persists package tier + payment tracking, and shares 7-language WhatsApp to wa.me/91<phone>", async () => {
      useKundliViewerStore.setState({
        session: {
          input: {
            name: "Kavya Kulkarni",
            dob: "1996-04-12",
            birthDate: "1996-04-12",
            birthTime: "07:45",
            latitude: 14.5479,
            longitude: 74.3188,
            gender: "Female",
            pincode: "581326"
          } as any,
          birthDateYmd: "1996-04-12",
          birthTimeHm: "07:45",
          homePlaceName: "Gokarna",
          placeLabel: "Gokarna",
          result: {} as any,
          dasha: [],
          dailyPrediction: ""
        }
      });

      const createSpy = vi.spyOn(dbService, "createConsultationSession");
      const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

      render(<ConsultationGeneratorPage />);

      // Gender prefilled from activeKundliSession.input.gender ("Female" -> "female")
      const femaleBtn = screen.getByTestId("gender-option-female");
      expect(femaleBtn.getAttribute("aria-pressed")).toBe("true");

      // Enter optional Devotee WhatsApp Phone & select VIP ₹499 package + Razorpay ref + Hindi language
      const phoneInput = screen.getByLabelText(/Devotee Phone/i);
      fireEvent.change(phoneInput, { target: { value: "9876543210" } });

      fireEvent.click(screen.getByTestId("package-tier-consult_vip_499"));
      fireEvent.change(screen.getByLabelText(/Order Ref/i), {
        target: { value: "order_vip_499_test" }
      });

      // Switch language to Hindi
      fireEvent.click(screen.getByText("हिन्दी"));

      // Submit form
      const submitBtn = screen.getByRole("button", { name: /ಲಿಂಕ್ ರಚಿಸಿ/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(createSpy).toHaveBeenCalledTimes(1);
      });

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          gender: "female",
          language: "hi",
          packageTier: "vip",
          amountInr: 499,
          paymentStatus: "paid",
          razorpayOrderId: "order_vip_499_test"
        })
      );

      // Generated TTL copy must NOT claim 40-min auto-delete; must reflect 20-min start + 6-hour PDF window
      await waitFor(() => {
        expect(screen.getByText(/6-Hour PDF Window/i)).toBeInTheDocument();
      });
      expect(document.body.textContent).not.toContain("೪೦ ನಿಮಿಷಗಳ ಆಟೋ-ಡಿಲೀಟ್");
      expect(document.body.textContent).not.toContain("40 minutes auto-delete");

      // Click WhatsApp share -> targets wa.me/919876543210 with Hindi 7-lang invite
      const waBtn = screen.getByRole("button", { name: /WhatsApp \(9876543210\)/i });
      fireEvent.click(waBtn);

      expect(openSpy).toHaveBeenCalledTimes(1);
      const waUri = openSpy.mock.calls[0][0] as string;
      expect(waUri.startsWith("https://wa.me/919876543210?text=")).toBe(true);
      const decodedText = decodeURIComponent(waUri.split("?text=")[1]);
      expect(decodedText).toContain("श्रीराम पंडित");
      expect(decodedText).toContain("9972339362");
      expect(decodedText).toContain("६ घंटे");
      // Zero Kannada leakage in Hindi WhatsApp invite
      expect(/[\u0C80-\u0CFF]/.test(decodedText)).toBe(false);
    });

    it("builds targeted wa.me/91<phone> URLs cleanly across formats", () => {
      expect(buildWhatsAppShareUrl("Namaste", "9876543210")).toBe(
        "https://wa.me/919876543210?text=Namaste"
      );
      expect(buildWhatsAppShareUrl("Namaste", "+91 98765-43210")).toBe(
        "https://wa.me/919876543210?text=Namaste"
      );
      expect(buildWhatsAppShareUrl("Namaste", "09876543210")).toBe(
        "https://wa.me/919876543210?text=Namaste"
      );
      expect(buildWhatsAppShareUrl("Namaste", "")).toBe(
        "https://wa.me/?text=Namaste"
      );
    });

    it("allows verified non-exempt priest to issue links while deducting wallet coins and guarding insufficient balance", async () => {
      useAuthStore.setState({
        isAuthenticated: true,
        currentUser: "priest_anand",
        role: "priest"
      });

      const deductMock = vi.fn(async () => ({ success: false, error: "Insufficient coins (500 available, 1500 needed)." }));
      useWalletStore.setState({
        wallet: {
          id: "priest_anand",
          userId: "priest_anand",
          priestName: "Pandit Anand",
          coinBalance: 500,
          totalRechargedInr: 50,
          totalCoinsCredited: 500,
          totalCoinsSpent: 0,
          allowedModules: ["panchanga", "public_kundli"],
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        deductForService: deductMock as any
      });

      const createSpy = vi.spyOn(dbService, "createConsultationSession");

      render(<ConsultationGeneratorPage />);

      // Priest wallet badge visible (no "Super Admin Only" block!)
      expect(screen.getByTestId("priest-wallet-badge")).toHaveTextContent("500 Coins");
      expect(screen.getByTestId("priest-wallet-badge")).toHaveTextContent("1500 Coins");

      const nameInput = screen.getByPlaceholderText(/Pramod Kodagi/i);
      fireEvent.change(nameInput, { target: { value: "Suresh Bhat" } });

      fireEvent.click(screen.getByTestId("package-tier-consult_250"));

      const submitBtn = screen.getByRole("button", { name: /ಲಿಂಕ್ ರಚಿಸಿ/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(deductMock).toHaveBeenCalledWith(1500, expect.stringContaining("consult_250"), "Suresh Bhat");
      });
      // Session creation aborted when insufficient coins
      expect(createSpy).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toHaveTextContent(/Insufficient coins/i);

      // Now top up wallet & succeed
      const deductSuccessMock = vi.fn(async () => ({ success: true }));
      act(() => {
        useWalletStore.setState({
          wallet: {
            ...useWalletStore.getState().wallet!,
            coinBalance: 3000
          },
          deductForService: deductSuccessMock as any
        });
      });

      fireEvent.click(screen.getByRole("button", { name: /ಲಿಂಕ್ ರಚಿಸಿ/i }));
      await waitFor(() => {
        expect(deductSuccessMock).toHaveBeenCalledWith(1500, expect.stringContaining("consult_250"), "Suresh Bhat");
        expect(createSpy).toHaveBeenCalledTimes(1);
      });
    });

    it("computes and renders Paid Links Issued, Total INR Revenue, Average Rating, PDF Conversions & Package Breakdown KPIs", async () => {
      const sampleSessions: ConsultationSession[] = [
        makeSession("kn", {
          id: "bgn_rev_1",
          packageTier: "standard",
          amountInr: 250,
          paymentStatus: "paid",
          status: "active",
          messages: [
            { id: "welcome_1", sender: "astrologer", text: "Welcome", timestamp: new Date().toISOString() },
            { id: "u_1", sender: "user", text: "Career?", timestamp: new Date().toISOString() },
            { id: "a_1", sender: "astrologer", text: "Strong career growth in 2026.", timestamp: new Date().toISOString() }
          ]
        }),
        makeSession("en", {
          id: "bgn_rev_2",
          packageTier: "vip",
          amountInr: 598, // 499 + 99 extension
          paymentStatus: "paid",
          paidExtensionsCount: 1,
          status: "expired",
          messages: [
            { id: "u_2", sender: "user", text: "Marriage?", timestamp: new Date().toISOString() },
            { id: "a_2", sender: "astrologer", text: "Jupiter favors marriage.", timestamp: new Date().toISOString() }
          ]
        }),
        makeSession("hi", {
          id: "bgn_rev_3",
          packageTier: "family",
          amountInr: 399,
          paymentStatus: "paid",
          status: "pending",
          messages: []
        }),
        makeSession("ta", {
          id: "bgn_rev_4",
          packageTier: "trial",
          amountInr: 0,
          paymentStatus: "trial",
          status: "pending",
          messages: []
        })
      ];

      const sampleTelemetry: ConsultationTelemetry = {
        totalSessions: 4,
        totalQuestions: 2,
        totalUniqueUsers: 4,
        averageRating: 4.8,
        totalReviews: 12,
        questionsByDevotee: [],
        allQuestions: [],
        allReviews: []
      };

      const stats = computeGeneratorRevenueStats(sampleSessions, sampleTelemetry);
      expect(stats.paidLinksCount).toBe(3);
      expect(stats.totalRevenueInr).toBe(1247); // 250 + 598 + 399
      expect(stats.averageRating).toBe(4.8);
      expect(stats.pdfConvertedCount).toBe(2);
      expect(stats.pdfConversionRate).toBe(50);
      expect(stats.activeSessionsCount).toBe(1);
      expect(stats.pendingSessionsCount).toBe(2);
      expect(stats.packageBreakdown.consult_250).toEqual({ count: 1, revenueInr: 250 });
      expect(stats.packageBreakdown.consult_vip_499).toEqual({ count: 1, revenueInr: 598 });
      expect(stats.packageBreakdown.consult_family2_399).toEqual({ count: 1, revenueInr: 399 });
      expect(stats.packageBreakdown.trial_or_free).toEqual({ count: 1, revenueInr: 0 });
      expect(stats.packageBreakdown.extensionsCount).toBe(1);

      vi.spyOn(dbService, "listRecentConsultationSessions").mockResolvedValue(sampleSessions);
      vi.spyOn(dbService, "getConsultationTelemetry").mockResolvedValue(sampleTelemetry);

      render(<ConsultationGeneratorPage />);
      fireEvent.click(screen.getByRole("button", { name: /ವಿಶ್ಲೇಷಣೆ & ಆದಾಯ/i }));

      await waitFor(() => {
        expect(screen.getByTestId("kpi-paid-links")).toHaveTextContent("3");
      });
      expect(screen.getByTestId("kpi-total-revenue")).toHaveTextContent("₹1,247");
      expect(screen.getByTestId("kpi-average-rating")).toHaveTextContent("4.8");
      expect(screen.getByTestId("kpi-pdf-conversions")).toHaveTextContent(/2\s*\(50%\)/);
      expect(screen.getByTestId("package-breakdown-grid")).toHaveTextContent("₹598");
      expect(screen.getByTestId("package-breakdown-grid")).toHaveTextContent("₹399");
    });
  });

  describe("2. ConsultationSessionPdfTemplate: 7-Lang Gender & Age, Error Filtering, Smart Key Verdict, Personalized Closing & Scannable QR", () => {
    it("renders localized Gender & Age in pure native script across all 7 languages with zero Kannada leaks and zero tables", async () => {
      for (const lang of ALL_LANGS) {
        const session = makeSession(lang, {
          gender: "female",
          dob: "1994-03-10"
        });
        const profile = await computeDevoteePanchangaProfile(session);

        const { container, unmount } = render(
          <ConsultationSessionPdfTemplate
            session={session}
            panchangaProfile={profile}
            messages={[]}
          />
        );

        expect(container.querySelectorAll("table, tr, td, th").length).toBe(0);
        const identityGrid = container.querySelector('[data-testid="pdf-identity-grid"]')!;
        const idText = identityGrid.textContent || "";

        // Expected native gender & age labels
        if (lang === "kn") {
          expect(idText).toContain("ಸ್ತ್ರೀ");
          expect(idText).toContain("ವರ್ಷ");
        } else {
          expect(/[\u0C80-\u0CFF]/.test(idText)).toBe(false);
          if (lang === "en") {
            expect(idText).toContain("Female");
            expect(idText).toContain("Years");
          } else if (lang === "hi") {
            expect(idText).toContain("महिला");
            expect(idText).toContain("वर्ष");
          } else if (lang === "te") {
            expect(idText).toContain("స్త్రీ");
            expect(idText).toContain("సంవత్సరాలు");
          } else if (lang === "ta") {
            expect(idText).toContain("பெண்");
            expect(idText).toContain("வயது");
          } else if (lang === "ml") {
            expect(idText).toContain("സ്ത്രീ");
            expect(idText).toContain("വയസ്സ്");
          } else if (lang === "mr") {
            expect(idText).toContain("स्त्री");
            expect(idText).toContain("वर्षे");
          }
        }

        // Scannable QR Code linking to /antaranga?mode=consult&ref=pdf_share
        const qrImg = container.querySelector('img[alt*="QR Code"]') as HTMLImageElement;
        expect(qrImg).not.toBeNull();
        expect(qrImg.getAttribute("data-qr-payload")).toContain("/antaranga?mode=consult&ref=pdf_share");
        expect(qrImg.getAttribute("src")).toMatch(/^data:image\/(svg\+xml|png)/);

        // Explore More footer strip present cleanly in pure language
        const exploreEl = container.querySelector('[data-testid="pdf-explore-more-strip"]')!;
        expect(exploreEl.textContent).toContain("249");
        if (lang !== "kn") {
          expect(/[\u0C80-\u0CFF]/.test(exploreEl.textContent || "")).toBe(false);
        }

        unmount();
      }
    });

    it("filters astro_err_* messages, suppresses Key Verdict on welcome greetings and short follow-ups, and personalizes conclusion + contextual Gokarna Seva", async () => {
      const session = makeSession("en", {
        name: "Rohan Sharma",
        gender: "male",
        dob: "1991-06-15"
      });
      const profile = await computeDevoteePanchangaProfile(session);

      const messages: ConsultationChatMessage[] = [
        {
          id: "welcome_1",
          sender: "astrologer",
          text: "Namaskara Rohan ji, I am Shreeram Pandit from Gokarna.",
          timestamp: new Date().toISOString()
        },
        {
          id: "u_1",
          sender: "user",
          text: "When will my marriage and career settle down?",
          timestamp: new Date().toISOString()
        },
        {
          id: "astro_err_999",
          sender: "astrologer",
          text: "INTERNAL_ASTRO_ERR_SHOULD_BE_FILTERED",
          timestamp: new Date().toISOString()
        },
        {
          id: "a_1",
          sender: "astrologer",
          text:
            "Jupiter's transit strongly activates your 7th house and 10th house leadership momentum over the coming two quarters.\n\nFocus on steady communication and align your career shift after the upcoming Bhukti change.",
          timestamp: new Date().toISOString(),
          hasDosha: true,
          doshaName: "Kuja Dosha"
        },
        {
          id: "u_2",
          sender: "user",
          text: "Is Thursday morning okay for the proposal talk?",
          timestamp: new Date().toISOString()
        },
        {
          id: "a_2_short_followup",
          sender: "astrologer",
          text: "Yes, Thursday morning between 9 AM and 11 AM is auspicious.",
          timestamp: new Date().toISOString(),
          intent: "clarification"
        }
      ];

      const { container } = render(
        <ConsultationSessionPdfTemplate
          session={session}
          panchangaProfile={profile}
          messages={messages}
        />
      );

      // astro_err_* completely omitted
      expect(container.textContent).not.toContain("INTERNAL_ASTRO_ERR_SHOULD_BE_FILTERED");

      // Only the rich primary verdict gets the "Key Verdict" pill (not welcome, not short follow-up)
      const verdictPills = container.querySelectorAll('[data-testid="pdf-key-verdict-pill"]');
      expect(verdictPills.length).toBe(1);

      expect(
        isRichPrimaryVerdict({
          questionIndex: 1,
          questionMsg: messages[1],
          answerMsg: messages[3]
        })
      ).toBe(true);
      expect(
        isRichPrimaryVerdict({
          questionIndex: 2,
          questionMsg: messages[4],
          answerMsg: messages[5]
        })
      ).toBe(false);

      // Personalized conclusion references actual explored domains, Lagna/Rashi, Dasha, and Kuja Dosha
      const conclusionText =
        container.querySelector('[data-testid="pdf-personalized-conclusion"]')?.textContent || "";
      expect(conclusionText).toContain("Rohan Sharma");
      expect(conclusionText).toContain(profile.lagna);
      expect(conclusionText).toContain(profile.rashi);
      expect(conclusionText).toContain("Career & Profession");
      expect(conclusionText).toContain("Marriage & Harmony");
      expect(conclusionText).toContain("Kuja Dosha");

      // Contextual Gokarna Seva highlights Kuja Dosha when surfaced
      const exploreText =
        container.querySelector('[data-testid="pdf-explore-more-strip"]')?.textContent || "";
      expect(exploreText).toContain("25-Chapter Sampoorna Master Report (₹249 upgrade)");
      expect(exploreText).toContain("30-Day Personal Panchanga QR");
      expect(exploreText).toContain("Kuja Dosha");

      // Different session produces a distinct conclusion
      const altConclusion = buildPersonalizedClosingTakeaway({
        lang: "en",
        devoteeName: "Anita Rao",
        lagna: "Simha",
        moonRashi: "Vrishabha",
        runningDasha: "Shukra Mahadasha",
        exploredDomains: ["HEALTH"],
        surfacedDoshas: []
      });
      expect(altConclusion).not.toBe(conclusionText);
      expect(altConclusion).toContain("Health & Vitality");
    });
  });

  describe("3. consultationPdfService: onProgress Callback, Layout Guard & Tall Q&A Pagination", () => {
    it("emits monotonic onProgress callbacks, enforces fixed left:0 top:0 900px vertical block layout, and expands/paginates tall Q&A sections without clipping", async () => {
      const wrapper = document.createElement("div");
      wrapper.setAttribute(
        "style",
        "position: fixed; left: 0px; top: 0px; width: 900px; opacity: 0; height: 0px; overflow: hidden;"
      );

      const container = document.createElement("div");
      container.id = "consultation-session-pdf-container";

      const sec1 = document.createElement("div");
      sec1.className = "pdf-section";
      sec1.setAttribute("data-section", "consultation-cover-patrika");
      sec1.textContent = "Baggona Panchanga Patrika";

      const sec2 = document.createElement("div");
      sec2.className = "pdf-section";
      sec2.setAttribute("data-section", "consultation-qa-tall");
      sec2.textContent = "Very tall Q&A block content";

      container.appendChild(sec1);
      container.appendChild(sec2);
      wrapper.appendChild(container);
      document.body.appendChild(wrapper);

      const progressEvents: Array<{ pct: number; label: string }> = [];
      const pdf = await captureConsultationSessionPdf(
        container,
        "test_consultation.pdf",
        false,
        (pct, label) => progressEvents.push({ pct, label })
      );

      document.body.removeChild(wrapper);

      // Progress callbacks monotonically reach 100
      expect(progressEvents.length).toBeGreaterThanOrEqual(4);
      expect(progressEvents[progressEvents.length - 1].pct).toBe(100);
      for (let i = 1; i < progressEvents.length; i++) {
        expect(progressEvents[i].pct).toBeGreaterThanOrEqual(progressEvents[i - 1].pct);
      }

      // Layout guard checks: zero negative left offsets, forced 900px vertical block
      expect(canvasCaptureSnapshots.length).toBe(2);
      for (const snap of canvasCaptureSnapshots) {
        expect(snap.position).toBe("fixed");
        expect(snap.left).toBe("0px");
        expect(snap.top).toBe("0px");
        expect(snap.width).toBe("900px");
        expect(snap.boxSizing).toBe("border-box");
        expect(snap.overflowX).toBe("hidden");
        expect(snap.childDisplay).toBe("block");
      }

      // Page 1 holds Patrika (97mm at 194mm width), Page 2 handles tall Q&A block (366mm > 297mm) without clipping!
      expect(pdf.getNumberOfPages()).toBe(2);
      pdf.setPage(1);
      expect(pdf.internal.pageSize.getWidth()).toBeCloseTo(210, 1);
      expect(pdf.internal.pageSize.getHeight()).toBeCloseTo(297, 1);

      pdf.setPage(2);
      expect(pdf.internal.pageSize.getWidth()).toBeCloseTo(210, 1);
      expect(pdf.internal.pageSize.getHeight()).toBeGreaterThan(297);
    });
    it("slices a tall Q&A canvas cleanly along whitespace gaps onto standard 210x297mm A4 pages when 2D pixel buffer is available", async () => {
      // Simulate real browser 2D pixel canvas with dark ink rows and a bright parchment gap around y=2400
      const origCreateElement = document.createElement.bind(document);
      vi.spyOn(document, "createElement").mockImplementation(((tagName: string) => {
        const el = origCreateElement(tagName);
        if (tagName.toLowerCase() === "canvas") {
          const fakeCanvas = el as HTMLCanvasElement;
          fakeCanvas.toDataURL = () =>
            "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
          fakeCanvas.getContext = (() => ({
            drawImage: vi.fn(),
            getImageData: (_sx: number, _sy: number, w: number, h: number) => {
              const data = new Uint8ClampedArray(w * h * 4);
              for (let y = 0; y < h; y++) {
                // Leave a clean ivory gap at y = 2200..2215 (within 35%..100% of 2570px A4 maxSlicePx)
                const isGapRow = y >= 2200 && y <= 2215;
                for (let x = 0; x < w; x++) {
                  const idx = (y * w + x) * 4;
                  data[idx] = isGapRow ? 255 : 40;
                  data[idx + 1] = isGapRow ? 247 : 20;
                  data[idx + 2] = isGapRow ? 237 : 10;
                  data[idx + 3] = 255;
                }
              }
              return { data, width: w, height: h };
            }
          })) as any;
        }
        return el;
      }) as typeof document.createElement);

      const container = document.createElement("div");
      container.id = "consultation-session-pdf-container";
      const tallSec = document.createElement("div");
      tallSec.className = "pdf-section";
      tallSec.setAttribute("data-section", "consultation-qa-tall");
      tallSec.textContent = "Long multi-paragraph astrological reading";
      container.appendChild(tallSec);
      document.body.appendChild(container);

      const pdf = await captureConsultationSessionPdf(container, "tall_split.pdf", false);
      document.body.removeChild(container);

      // Split cleanly into 2 standard 210x297mm A4 pages instead of clipping or oversized distortion!
      expect(pdf.getNumberOfPages()).toBe(2);
      pdf.setPage(1);
      expect(pdf.internal.pageSize.getWidth()).toBeCloseTo(210, 1);
      expect(pdf.internal.pageSize.getHeight()).toBeCloseTo(297, 1);
      pdf.setPage(2);
      expect(pdf.internal.pageSize.getWidth()).toBeCloseTo(210, 1);
      expect(pdf.internal.pageSize.getHeight()).toBeCloseTo(297, 1);
    });
  });
});
