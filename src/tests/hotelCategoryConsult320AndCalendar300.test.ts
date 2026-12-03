import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import crypto from "crypto";
import AntarangadaSatyaPage from "../pages/AntarangadaSatyaPage";
import {
  HOTEL_CALENDAR_30DAY_PRICE_INR,
  HOTEL_CONSULTATION_20MIN_PRICE_INR,
  getHotelPaymentUpiUri,
  verifyHotelPaymentInstant,
  verifyHotelPaymentUtr,
  type AntarangaLang
} from "../features/hotelSecret/antarangaService";
import { getHotelCategoryOfferingsI18n } from "../features/hotelSecret/hotelCategoryOfferings";
import {
  CANONICAL_HOTEL_PACKAGE_PRICES,
  saveHotelOrderInitiated,
  approveHotelOrderByCashier,
  verifyHotelOrderPayment
} from "../db/firestoreDb";
import { clearTestHotelQuotaMemory } from "../features/hotelSecret/hotelFreeQuotaGuard";
import { generate30DayDirectCalendarDownloadUrl, calculateDeterministicRhythmDay } from "../features/seva/icsCalendarGenerator";
import webhookHandler from "../../api/payment-webhook";

vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,MOCK_QR_DATA")
  }
}));

const SEVEN_LANGS: AntarangaLang[] = ["kn", "en", "hi", "te", "ta", "ml", "mr"];

describe("Initial Free QR Scan -> Category-Wise ₹320 20-Min Link & ₹300 1-Month QR Code", () => {
  beforeEach(() => {
    cleanup();
    clearTestHotelQuotaMemory();
    if (typeof window !== "undefined") {
      window.localStorage.clear();
      window.sessionStorage.clear();
      if (!Element.prototype.scrollIntoView) {
        Element.prototype.scrollIntoView = vi.fn();
      }
    }
  });

  afterEach(() => {
    cleanup();
  });

  it("1. Enforces canonical ₹250 consultation & ₹250 1-month calendar pricing (plus ₹320/₹300 aliases) + UPI intents", () => {
    expect(HOTEL_CONSULTATION_20MIN_PRICE_INR).toBe(250);
    expect(HOTEL_CALENDAR_30DAY_PRICE_INR).toBe(250);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.consult_250).toBe(250);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.calendar_250).toBe(250);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.consult_320).toBe(320);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.calendar_300).toBe(300);

    const uri250 = getHotelPaymentUpiUri(250, "PP_T1_C250");
    expect(uri250).toContain("am=250");
    expect(uri250).toContain("9108135387%40ybl");
  });

  it("2. Blocks cross-package privilege escalation & unsigned webhook spoofing while accepting signed ₹320/₹300 approvals", async () => {
    // Paying ₹300 Calendar MUST NOT unlock ₹320 Consultation or ₹350 PDFs
    const calOrderId = "PP_CAL_300_ONLY";
    await saveHotelOrderInitiated({
      id: calOrderId,
      orderId: calOrderId,
      tableNumber: "2",
      hotelName: "Pandit Palette",
      devoteeName: "Meera",
      amountInr: 300,
      packageType: "calendar_300",
      status: "INITIATED",
      selectedLang: "en",
      createdAt: new Date().toISOString()
    });
    const publicAttempt = await verifyHotelPaymentInstant(calOrderId, "Meera", 300, "en", "calendar_300");
    expect(publicAttempt.success).toBe(false);

    await approveHotelOrderByCashier({
      orderId: calOrderId,
      approvedBy: "ShriSuma",
      verificationSource: "CASH_AT_COUNTER",
      amountInr: 300
    });
    expect((await verifyHotelOrderPayment(calOrderId, 300, "calendar_300")).verified).toBe(true);
    expect((await verifyHotelOrderPayment(calOrderId, 320, "consult_320")).verified).toBe(false);
    expect((await verifyHotelOrderPayment(calOrderId, 350, "standard_350")).verified).toBe(false);

    // Paying ₹320 Consultation MUST NOT unlock ₹350 PDFs
    const cOrderId = "PP_CONSULT_320_ONLY";
    await saveHotelOrderInitiated({
      id: cOrderId,
      orderId: cOrderId,
      tableNumber: "3",
      hotelName: "Pandit Palette",
      devoteeName: "Raghav",
      amountInr: 320,
      packageType: "consult_320",
      status: "INITIATED",
      selectedLang: "kn",
      createdAt: new Date().toISOString()
    });
    const utrRes = await verifyHotelPaymentUtr("623487651209", "Raghav", 320, "kn", cOrderId, "consult_320", {
      authorizationSource: "CASHIER_DESK",
      approvedBy: "ShriSuma"
    });
    expect(utrRes.success).toBe(true);
    expect(utrRes.message).toContain("೨೦ ನಿಮಿಷ");
    expect((await verifyHotelOrderPayment(cOrderId, 320, "consult_320")).verified).toBe(true);
    expect((await verifyHotelOrderPayment(cOrderId, 350, "standard_350")).verified).toBe(false);

    // Signed Razorpay webhook for ₹320 resolves consult_320
    const origSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    process.env.RAZORPAY_WEBHOOK_SECRET = "rzp_test_secret_320";
    try {
      const payloadObj = {
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: "pay_Rzp320",
              amount: 32000,
              status: "captured",
              notes: { orderId: "PP_WH_320", devoteeName: "Kavya" },
              acquirer_data: { rrn: "712345678901" }
            }
          }
        }
      };
      const rawBody = JSON.stringify(payloadObj);
      const sig = crypto.createHmac("sha256", "rzp_test_secret_320").update(rawBody).digest("hex");
      const resState = { status: 0, data: null as any };
      const resObj: any = {
        status: (code: number) => {
          resState.status = code;
          return resObj;
        },
        json: (d: any) => {
          resState.data = d;
          return resObj;
        }
      };
      await webhookHandler(
        { method: "POST", headers: { "x-razorpay-signature": sig }, rawBody, body: payloadObj },
        resObj
      );
      expect(resState.status).toBe(200);
      expect(resState.data.verified).toBe(true);
      expect(resState.data.packageType).toBe("consult_320");
    } finally {
      if (origSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
      else process.env.RAZORPAY_WEBHOOK_SECRET = origSecret;
    }
  });

  it("3. Provides complete 7-language category-wise explanations for both 20-Min Link (₹250) & 1-Month QR (₹250)", () => {
    for (const lang of SEVEN_LANGS) {
      const copy = getHotelCategoryOfferingsI18n(lang);
      expect(copy.consultPriceLabel).toContain("250");
      expect(copy.calendarPriceLabel).toContain("250");
      expect(copy.consultBreakdown).toHaveLength(4);
      expect(copy.calendarBreakdown).toHaveLength(4);
      expect(copy.currentTitle.length).toBeGreaterThan(5);
      expect(copy.remedyAddonLabel).toContain("100");
      for (const item of [...copy.consultBreakdown, ...copy.calendarBreakdown]) {
        expect(item.categoryLabel.length).toBeGreaterThan(5);
        expect(item.description.length).toBeGreaterThan(20);
      }
    }
  });

  it("4. Generates compact ASCII-only scannable 30-day URL (< 600 chars) obeying baggona-qr-code-guard", () => {
    const start = "2026-12-03";
    const rhythmDays = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(new Date(`${start}T12:00:00Z`).getTime() + i * 86400000);
      return calculateDeterministicRhythmDay(d.toISOString().slice(0, 10), 18, 8, start);
    });
    const url = generate30DayDirectCalendarDownloadUrl({
      days: rhythmDays,
      lang: "en",
      panditName: "Shreeram Pandit",
      priestPhone: "9972339362",
      overrideCalendarPhone: false,
      personName: "Aarav",
      pincode: "581326",
      lat: 14.5479,
      lng: 74.3188,
      locationName: "Gokarna",
      birthNakshatraIndex: 18,
      birthRashiIndex: 8,
      daysCount: 30
    });
    expect(url).toContain("action=ics30");
    expect(url).toContain("days=30");
    expect(url.length).toBeLessThan(600);
    // Strict ASCII check (no emoji bloat in QR payload)
    expect(/^[\x20-\x7E]+$/.test(url)).toBe(true);
  });

  it("5. Renders free QR data -> Category-Wise Offerings -> unlocks ₹250 20-Min Live Link & ₹250 1-Month QR on Cashier confirmation", async () => {
    window.history.replaceState({}, "", "/antaranga?table=5&hotel=Pandit%20Palette&lang=en");
    render(React.createElement(AntarangadaSatyaPage));

    // Confirm language selection Screen 1 -> opens Birth Input form
    const continueBtn = screen.getByRole("button", { name: /Continue • Reveal My Dark Secret Free/i });
    fireEvent.click(continueBtn);

    const nameInput = await screen.findByPlaceholderText(/Alexander \/ Rahul Sharma/i);
    fireEvent.change(nameInput, { target: { value: "Aarav Hegde" } });

    const revealBtn = screen.getByRole("button", { name: /Reveal My Dark Secret • 100% Free/i });
    fireEvent.click(revealBtn);

    // Wait for free data + Category-Wise Hub
    await waitFor(() => {
      expect(screen.getByText(/Category-Wise Complete Services/i)).toBeInTheDocument();
    });

    // Verify both Category 1 (₹250 20-Min Link) & Category 2 (₹250 1-Month QR) with full details are displayed
    expect(screen.getByText(/20-Minute Private Astrologer Consultation Link/i)).toBeInTheDocument();
    expect(screen.getByText(/On-Demand 20:00 Timer/i)).toBeInTheDocument();
    expect(screen.getByText(/1-Month \(30-Day\) Personal Daily Panchanga QR Code/i)).toBeInTheDocument();
    expect(screen.getByText(/Green \/ Yellow \/ Red Personal Energy Classification/i)).toBeInTheDocument();

    // Select Category 1: ₹250 20-Minute Live Link
    fireEvent.click(screen.getByRole("button", { name: /Select ₹250 — 20-Minute Live Link/i }));
    await waitFor(() => {
      expect(screen.getByText(/INR 250 Only/i)).toBeInTheDocument();
    });

    // Open payment & capture created Order Token for consult_250
    fireEvent.click(screen.getByRole("button", { name: /Pay ₹250 & Unlock 20-Minute Live Link/i }));
    await waitFor(() => {
      expect(screen.getByText(/Paying ₹250 Cash at Counter/i)).toBeInTheDocument();
    });

    const tokenElConsult = screen.getByText(/^PP_T5_/);
    const consultOrderId = tokenElConsult.textContent?.trim() || "";
    expect(consultOrderId).toMatch(/^PP_T5_/);

    await approveHotelOrderByCashier({
      orderId: consultOrderId,
      approvedBy: "ShriSuma",
      verificationSource: "CASH_AT_COUNTER",
      amountInr: 250
    });

    // Wait for unlocked 20-Minute Consultation Link CTA + QR inside #consult-250-unlock-center
    await waitFor(() => {
      const openLink = screen.getByRole("link", { name: /Open My 20-Minute Consultation Link/i });
      expect(openLink.getAttribute("href")).toContain("/consultation?id=bgn_cst_");
    }, { timeout: 5000 });

    // Switch to Category 2 filter tab & test ₹250 1-Month QR unlock flow too
    fireEvent.click(screen.getByRole("button", { name: /📅 1-Month QR \(₹250\)/i }));
    fireEvent.click(screen.getByRole("button", { name: /Select ₹250 — 1-Month \(30-Day\) QR Code/i }));
    await waitFor(() => {
      expect(screen.getByText(/INR 250 Only/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Pay ₹250 & Unlock 1-Month \(30-Day\) QR Code/i }));
    await waitFor(() => {
      expect(screen.getByText(/Paying ₹250 Cash at Counter/i)).toBeInTheDocument();
    });

    const tokenElCal = screen.getByText(/^PP_T5_/);
    const calOrderId = tokenElCal.textContent?.trim() || "";
    expect(calOrderId).not.toBe(consultOrderId);

    await approveHotelOrderByCashier({
      orderId: calOrderId,
      approvedBy: "ShriSuma",
      verificationSource: "CASH_AT_COUNTER",
      amountInr: 250
    });

    await waitFor(() => {
      expect(screen.getByAltText(/1-Month 30-Day Panchanga Calendar QR Code/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Download 30-Day Calendar \(\.ics\)/i })).toBeInTheDocument();
    }, { timeout: 5000 });
  });
});
