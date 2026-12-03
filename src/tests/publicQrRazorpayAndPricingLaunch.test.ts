import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import crypto from "crypto";
import AntarangadaSatyaPage from "../pages/AntarangadaSatyaPage";
import {
  HOTEL_CURRENT_PDF_PRICE_INR,
  HOTEL_CURRENT_REMEDY_PRICE_INR,
  HOTEL_PDF_PRICE_INR,
  HOTEL_REMEDY_ADDON_INR,
  HOTEL_PREMIUM_REMEDY_PRICE_INR,
  HOTEL_CALENDAR_30DAY_PRICE_INR,
  HOTEL_CONSULTATION_20MIN_PRICE_INR
} from "../features/hotelSecret/antarangaService";
import {
  CANONICAL_HOTEL_PACKAGE_PRICES,
  saveHotelOrderInitiated,
  approveHotelOrderByCashier,
  verifyHotelOrderPayment
} from "../db/firestoreDb";
import { clearTestHotelQuotaMemory } from "../features/hotelSecret/hotelFreeQuotaGuard";
import {
  handleCreateRazorpayOrder as createOrderHandler,
  handleVerifyRazorpayPayment as verifyRazorpayHandler
} from "../../api/razorpay-checkout";
import webhookHandler from "../../api/payment-webhook";

vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,MOCK_QR_DATA")
  }
}));

function makeMockRes() {
  const resState = { status: 0, data: null as any };
  const resObj: any = {
    status: (code: number) => {
      resState.status = code;
      return resObj;
    },
    json: (d: any) => {
      resState.data = d;
      return resObj;
    },
    end: (txt?: string) => {
      if (txt && !resState.data) {
        try {
          resState.data = JSON.parse(txt);
        } catch {
          resState.data = txt;
        }
      }
      return resObj;
    }
  };
  return { resState, resObj };
}

describe("Public QR Launch: Janma Kundali Only + ₹250/₹350/+₹100 Remedy Pricing + Razorpay Gateway Security", () => {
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
    vi.unstubAllGlobals();
    cleanup();
  });

  it("1. Enforces canonical public pricing: Current ₹250 (+₹100=₹350), 25-Ch 5-Year ₹350 (+₹100=₹450), Calendar ₹250, Consult ₹250", () => {
    expect(HOTEL_CURRENT_PDF_PRICE_INR).toBe(250);
    expect(HOTEL_CURRENT_REMEDY_PRICE_INR).toBe(350);
    expect(HOTEL_PDF_PRICE_INR).toBe(350);
    expect(HOTEL_REMEDY_ADDON_INR).toBe(100);
    expect(HOTEL_PREMIUM_REMEDY_PRICE_INR).toBe(450);
    expect(HOTEL_CALENDAR_30DAY_PRICE_INR).toBe(250);
    expect(HOTEL_CONSULTATION_20MIN_PRICE_INR).toBe(250);

    expect(CANONICAL_HOTEL_PACKAGE_PRICES.current_250).toBe(250);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.current_remedy_350).toBe(350);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.standard_350).toBe(350);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.remedy_450).toBe(450);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.calendar_250).toBe(250);
    expect(CANONICAL_HOTEL_PACKAGE_PRICES.consult_250).toBe(250);
  });

  it("2. Strictly isolates every ₹250/₹350 package against cross-package bypass or privilege escalation", async () => {
    // A. Paying ₹250 for calendar_250 MUST NOT unlock consult_250 or current_250 PDFs
    const calOrderId = "PUB_CAL_250";
    await saveHotelOrderInitiated({
      id: calOrderId,
      orderId: calOrderId,
      tableNumber: "PUBLIC",
      hotelName: "Baggona Panchanga Public QR",
      devoteeName: "Ananya",
      amountInr: 250,
      packageType: "calendar_250",
      status: "INITIATED",
      selectedLang: "en",
      createdAt: new Date().toISOString()
    });
    expect((await verifyHotelOrderPayment(calOrderId, 250, "calendar_250")).verified).toBe(false);

    await approveHotelOrderByCashier({
      orderId: calOrderId,
      approvedBy: "ShriSuma",
      verificationSource: "CASH_AT_COUNTER",
      amountInr: 250
    });
    expect((await verifyHotelOrderPayment(calOrderId, 250, "calendar_250")).verified).toBe(true);
    expect((await verifyHotelOrderPayment(calOrderId, 250, "consult_250")).verified).toBe(false);
    expect((await verifyHotelOrderPayment(calOrderId, 250, "current_250")).verified).toBe(false);
    expect((await verifyHotelOrderPayment(calOrderId, 350, "standard_350")).verified).toBe(false);

    // B. Paying ₹350 for current_remedy_350 unlocks current_250 + current_remedy_350, MUST NOT unlock 25-chapter standard_350
    const curRemOrderId = "PUB_CUR_REM_350";
    await saveHotelOrderInitiated({
      id: curRemOrderId,
      orderId: curRemOrderId,
      tableNumber: "PUBLIC",
      hotelName: "Baggona Panchanga Public QR",
      devoteeName: "Vikram",
      amountInr: 350,
      packageType: "current_remedy_350",
      status: "INITIATED",
      selectedLang: "kn",
      createdAt: new Date().toISOString()
    });
    await approveHotelOrderByCashier({
      orderId: curRemOrderId,
      approvedBy: "ShriSuma",
      verificationSource: "CASH_AT_COUNTER",
      amountInr: 350
    });
    expect((await verifyHotelOrderPayment(curRemOrderId, 350, "current_remedy_350")).verified).toBe(true);
    expect((await verifyHotelOrderPayment(curRemOrderId, 250, "current_250")).verified).toBe(true);
    expect((await verifyHotelOrderPayment(curRemOrderId, 350, "standard_350")).verified).toBe(false);
    expect((await verifyHotelOrderPayment(curRemOrderId, 450, "remedy_450")).verified).toBe(false);
  });

  it("3. Enforces Razorpay /api/create-razorpay-order and cryptographic HMAC-SHA256 /api/verify-razorpay-payment", async () => {
    const origKeyId = process.env.RAZORPAY_KEY_ID;
    const origKeySecret = process.env.RAZORPAY_KEY_SECRET;
    try {
      // A. Missing env keys returns configured: false cleanly without faking payment
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
      const missingRes = makeMockRes();
      await createOrderHandler(
        {
          method: "POST",
          body: { orderId: "ORD_NOKEYS", packageType: "current_250", amountInr: 250 }
        },
        missingRes.resObj
      );
      expect(missingRes.resState.status).toBe(200);
      expect(missingRes.resState.data.configured).toBe(false);
      expect(missingRes.resState.data.reason).toBe("RAZORPAY_KEYS_NOT_SET");

      // B. Configured keys reject underpaid request & create live Razorpay order cleanly
      process.env.RAZORPAY_KEY_ID = "rzp_test_baggona_123";
      process.env.RAZORPAY_KEY_SECRET = "rzp_secret_baggona_xyz";

      const underpaidRes = makeMockRes();
      await createOrderHandler(
        {
          method: "POST",
          body: { orderId: "ORD_UNDER", packageType: "standard_350", amountInr: 50 }
        },
        underpaidRes.resObj
      );
      expect(underpaidRes.resState.status).toBe(400);

      const fetchMock = vi.fn(async (url: string) => {
        if (url.includes("/v1/orders")) {
          return new Response(
            JSON.stringify({ id: "order_RzpLive789", amount: 25000, currency: "INR" }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        if (url.includes("/v1/payments/pay_Uncaptured999")) {
          return new Response(
            JSON.stringify({ id: "pay_Uncaptured999", order_id: "order_RzpLive789", amount: 25000, status: "failed" }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        if (url.includes("/v1/payments/pay_CapturedValid01")) {
          return new Response(
            JSON.stringify({
              id: "pay_CapturedValid01",
              order_id: "order_RzpLive789",
              amount: 25000,
              status: "captured",
              acquirer_data: { rrn: "512345678901" }
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response("{}", { status: 200 });
      });
      vi.stubGlobal("fetch", fetchMock);

      const createdRes = makeMockRes();
      await createOrderHandler(
        {
          method: "POST",
          body: { orderId: "PUB_ORD_250", packageType: "current_250", amountInr: 250, devoteeName: "Meera" }
        },
        createdRes.resObj
      );
      expect(createdRes.resState.status).toBe(200);
      expect(createdRes.resState.data.configured).toBe(true);
      expect(createdRes.resState.data.razorpayOrderId).toBe("order_RzpLive789");
      expect(createdRes.resState.data.amount).toBe(25000);

      // C. Reject forged signature in /api/verify-razorpay-payment
      const forgedVerify = makeMockRes();
      await verifyRazorpayHandler(
        {
          method: "POST",
          body: {
            razorpay_order_id: "order_RzpLive789",
            razorpay_payment_id: "pay_CapturedValid01",
            razorpay_signature: "forged_bad_sig",
            orderId: "PUB_ORD_250",
            packageType: "current_250",
            amountInr: 250
          }
        },
        forgedVerify.resObj
      );
      expect(forgedVerify.resState.status).toBe(401);
      expect(forgedVerify.resState.data.verified).toBe(false);

      // D. Reject valid signature if Razorpay API reports payment failed/uncaptured
      const failedSig = crypto
        .createHmac("sha256", "rzp_secret_baggona_xyz")
        .update("order_RzpLive789|pay_Uncaptured999")
        .digest("hex");
      const failedPayVerify = makeMockRes();
      await verifyRazorpayHandler(
        {
          method: "POST",
          body: {
            razorpay_order_id: "order_RzpLive789",
            razorpay_payment_id: "pay_Uncaptured999",
            razorpay_signature: failedSig,
            orderId: "PUB_ORD_250",
            packageType: "current_250",
            amountInr: 250
          }
        },
        failedPayVerify.resObj
      );
      expect(failedPayVerify.resState.status).toBe(402);
      expect(failedPayVerify.resState.data.verified).toBe(false);

      // E. Accept genuine captured HMAC-signed Razorpay payment + isolate package in GET /api/payment-webhook
      const validSig = crypto
        .createHmac("sha256", "rzp_secret_baggona_xyz")
        .update("order_RzpLive789|pay_CapturedValid01")
        .digest("hex");
      const okVerify = makeMockRes();
      await verifyRazorpayHandler(
        {
          method: "POST",
          body: {
            razorpay_order_id: "order_RzpLive789",
            razorpay_payment_id: "pay_CapturedValid01",
            razorpay_signature: validSig,
            orderId: "PUB_ORD_250",
            packageType: "current_250",
            amountInr: 250,
            devoteeName: "Meera"
          }
        },
        okVerify.resObj
      );
      expect(okVerify.resState.status).toBe(200);
      expect(okVerify.resState.data.verified).toBe(true);
      expect(okVerify.resState.data.utr).toBe("512345678901");

      // Check webhook status allows current_250 but blocks consult_250 on same orderId
      const okPoll = makeMockRes();
      await webhookHandler(
        { method: "GET", url: "/api/payment-webhook?orderId=PUB_ORD_250&expectedAmount=250&expectedPackage=current_250" },
        okPoll.resObj
      );
      expect(okPoll.resState.data.verified).toBe(true);

      const blockedPoll = makeMockRes();
      await webhookHandler(
        { method: "GET", url: "/api/payment-webhook?orderId=PUB_ORD_250&expectedAmount=250&expectedPackage=consult_250" },
        blockedPoll.resObj
      );
      expect(blockedPoll.resState.data.verified).toBe(false);
    } finally {
      if (origKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
      else process.env.RAZORPAY_KEY_ID = origKeyId;
      if (origKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
      else process.env.RAZORPAY_KEY_SECRET = origKeySecret;
    }
  });

  it("4. Public QR /antaranga shows ONLY Janma Kundali with pure Baggona branding (zero Samudrika/Prashna/Table) & locks all downloads until payment verified", async () => {
    const origSearch = window.location.search;
    window.history.replaceState({}, "", "/antaranga?lang=en");
    try {
      render(React.createElement(AntarangadaSatyaPage));

      // Screen 1: Pure Baggona Panchanga branding, NO Pandit Palette / dining table text
      expect(screen.getAllByText(/Baggona Panchanga/i).length).toBeGreaterThan(0);
      expect(screen.queryByText(/Pandit Palette/i)).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Continue • Reveal My Dark Secret Free/i }));

      // Screen 2 Form: Only Janma Kundali + 3 timing modes (Exact Time, Rough Window, Date Only); ZERO Hasta/Mukha/Prashna/No Date buttons
      const nameInput = await screen.findByPlaceholderText(/Alexander \/ Rahul Sharma/i);
      expect(screen.queryByText(/Hasta Samudrika/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Mukha Samudrika/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Prashna Shastra/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/No Date\/Time/i)).not.toBeInTheDocument();
      expect(screen.getByText(/Exact Time/i)).toBeInTheDocument();
      expect(screen.getByText(/Rough Window/i)).toBeInTheDocument();
      expect(screen.getByText(/Date Only/i)).toBeInTheDocument();
      expect(screen.queryByText(/Pandit Palette/i)).not.toBeInTheDocument();

      fireEvent.change(nameInput, { target: { value: "Surya Rao" } });
      fireEvent.click(screen.getByRole("button", { name: /Reveal My Dark Secret • 100% Free/i }));

      await waitFor(() => {
        expect(screen.getAllByText(/Currently What Is Happening \+ Janma Kundali PDF/i).length).toBeGreaterThan(0);
      });

      // Default Current + Kundali = ₹250; download buttons MUST be disabled & locked!
      expect(screen.getByText(/INR 250 Only/i)).toBeInTheDocument();
      const lockedCurrBtn = screen.getByRole("button", {
        name: /Currently What Is Happening \+ Janma Kundali PDF \(🔒 ₹250 Payment Pending\)/i
      });
      expect(lockedCurrBtn).toBeDisabled();

      // Check +₹100 Remedy option toggles price cleanly to ₹350
      const remedyCheckboxes = screen.getAllByRole("checkbox", {
        name: /\+₹100 Add Sacred Gokarna Remedy & Mantra Dossier PDF/i
      });
      fireEvent.click(remedyCheckboxes[0]);
      await waitFor(() => {
        expect(screen.getByText(/INR 350 Only/i)).toBeInTheDocument();
      });

      // Switch to 5-Year 25-Chapter PDF (₹350) + check +₹100 Remedy -> ₹450
      fireEvent.click(remedyCheckboxes[1]);
      await waitFor(() => {
        expect(screen.getByText(/INR 450 Only/i)).toBeInTheDocument();
      });

      // Verify Razorpay pay button appears when opening payment section
      fireEvent.click(screen.getByRole("button", { name: /Pay & Unlock Premium PDFs \(₹450\)/i }));
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /Pay ₹450 via Razorpay/i })).toBeInTheDocument();
      });

      // Extract orderId & verify Cashier/Gateway unlock actually unlocks 25-Ch, Kundali, and Sacred Remedy buttons
      const tokenEl = screen.getByText(/^PP_T/);
      const orderId = tokenEl.textContent?.trim() || "";
      await approveHotelOrderByCashier({
        orderId,
        approvedBy: "ShriSuma",
        verificationSource: "RAZORPAY_WEBHOOK",
        amountInr: 450
      });

      await waitFor(() => {
        expect(screen.getByRole("button", { name: /5-Year Master Destiny PDF/i })).not.toBeDisabled();
        expect(screen.getByRole("button", { name: /Baggona Panchanga Janma Kundali PDF/i })).not.toBeDisabled();
        expect(screen.getByRole("button", { name: /Sacred Gokarna Remedy & Mantra Dossier PDF/i })).not.toBeDisabled();
      }, { timeout: 5000 });
    } finally {
      window.history.replaceState({}, "", `/antaranga${origSearch}`);
      cleanup();
    }
  });
});
