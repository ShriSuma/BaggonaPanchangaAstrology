// Serverless API: /api/verify-razorpay-payment
// Baggona Panchanga Astrology • Cryptographic HMAC-SHA256 Razorpay Checkout Verifier
import crypto from "crypto";
import {
  CANONICAL_PACKAGE_PRICES,
  registerServerVerifiedOrder,
  mirrorVerifiedOrderToFirestoreRest,
  notifyPaymentAdminEmail,
  timingSafeCompare,
  type VerifiedWebhookOrder
} from "./payment-webhook";

function sendResponse(res: any, status: number, data: any) {
  if (res.writableEnded || res.finished) return;
  if (typeof res.status === "function" && typeof res.json === "function") {
    res.status(status).json(data);
    return;
  }
  res.statusCode = status;
  if (typeof res.setHeader === "function") {
    res.setHeader("Content-Type", "application/json");
  }
  res.end(JSON.stringify(data));
}

async function parseJsonBody(req: any): Promise<any> {
  if (req.body && typeof req.body === "object" && Object.keys(req.body).length > 0) {
    return req.body;
  }
  if (typeof req.body === "string" && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  try {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(chunk as Buffer);
    }
    if (chunks.length > 0) {
      return JSON.parse(Buffer.concat(chunks).toString("utf8"));
    }
  } catch {
    // Ignore stream error
  }
  return {};
}

export default async function handler(req: any, res: any) {
  if (req.method === "OPTIONS") {
    return sendResponse(res, 204, {});
  }

  if (req.method !== "POST") {
    return sendResponse(res, 405, { verified: false, error: "Method not allowed. Use POST." });
  }

  try {
    const body = await parseJsonBody(req);
    const razorpayOrderId = String(body.razorpay_order_id || body.razorpayOrderId || "").trim();
    const razorpayPaymentId = String(body.razorpay_payment_id || body.razorpayPaymentId || "").trim();
    const razorpaySignature = String(body.razorpay_signature || body.razorpaySignature || "").trim();
    const orderId = String(body.orderId || "").trim();
    const packageType = String(body.packageType || "").trim();
    const devoteeName = String(body.devoteeName || "Public Devotee").trim();

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !orderId) {
      return sendResponse(res, 400, {
        success: false,
        verified: false,
        error: "Missing Razorpay verification fields (razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId)."
      });
    }

    if (!packageType || !(packageType in CANONICAL_PACKAGE_PRICES)) {
      return sendResponse(res, 400, {
        success: false,
        verified: false,
        error: `Unknown packageType: ${packageType}`
      });
    }

    const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "").trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (!keySecret) {
      return sendResponse(res, 503, {
        success: false,
        verified: false,
        error: "Razorpay gateway key secret is not configured on the server."
      });
    }

    // 1. Verify Razorpay Checkout HMAC-SHA256 signature (order_id|payment_id)
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    if (!timingSafeCompare(expectedSignature, razorpaySignature)) {
      return sendResponse(res, 401, {
        success: false,
        verified: false,
        error: "Invalid Razorpay HMAC-SHA256 signature — payment rejected."
      });
    }

    // 2. Authoritative Canonical Minimum Price & Live Razorpay Capture Verification
    const minCanonicalInr = CANONICAL_PACKAGE_PRICES[packageType];
    let verifiedAmountInr = Number(body.amountInr || minCanonicalInr);
    let rrn = razorpayPaymentId;

    if (keyId) {
      const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
      const payRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`, {
        method: "GET",
        headers: { Authorization: authHeader }
      });

      if (!payRes.ok) {
        return sendResponse(res, 402, {
          success: false,
          verified: false,
          error: "Razorpay payment lookup failed or payment was not found."
        });
      }

      const paymentEntity: any = await payRes.json().catch(() => null);
      const payStatus = String(paymentEntity?.status || "").toLowerCase();
      if (payStatus !== "captured" && payStatus !== "authorized") {
        return sendResponse(res, 402, {
          success: false,
          verified: false,
          error: `Razorpay payment status is '${payStatus}', not captured/authorized.`
        });
      }

      const paidInrFromGateway = Number(paymentEntity?.amount || 0) / 100;
      if (paidInrFromGateway < minCanonicalInr) {
        return sendResponse(res, 402, {
          success: false,
          verified: false,
          error: `Underpaid Razorpay transaction (₹${paidInrFromGateway} < ₹${minCanonicalInr}).`
        });
      }

      if (paymentEntity?.order_id && paymentEntity.order_id !== razorpayOrderId) {
        return sendResponse(res, 401, {
          success: false,
          verified: false,
          error: "Razorpay payment order_id mismatch."
        });
      }

      verifiedAmountInr = paidInrFromGateway;
      rrn =
        paymentEntity?.acquirer_data?.rrn ||
        paymentEntity?.acquirer_data?.upi_transaction_id ||
        razorpayPaymentId;
    } else if (verifiedAmountInr < minCanonicalInr) {
      return sendResponse(res, 400, {
        success: false,
        verified: false,
        error: `Verified amount (₹${verifiedAmountInr}) is below canonical price (₹${minCanonicalInr}).`
      });
    }

    const verifiedEntry: VerifiedWebhookOrder = {
      status: "PAID",
      orderId,
      amountInr: verifiedAmountInr,
      packageType,
      utr: rrn,
      paymentId: razorpayPaymentId,
      verificationSource: "RAZORPAY_WEBHOOK",
      webhookSignatureVerified: true,
      timestamp: new Date().toISOString()
    };

    registerServerVerifiedOrder(verifiedEntry);
    await mirrorVerifiedOrderToFirestoreRest(verifiedEntry, devoteeName);
    void notifyPaymentAdminEmail(verifiedEntry, devoteeName);

    return sendResponse(res, 200, {
      success: true,
      verified: true,
      verificationSource: "RAZORPAY_WEBHOOK",
      orderId,
      packageType,
      amountInr: verifiedAmountInr,
      razorpayOrderId,
      paymentId: razorpayPaymentId,
      utr: rrn,
      timestamp: verifiedEntry.timestamp
    });
  } catch (err: any) {
    console.error("[API /api/verify-razorpay-payment] Error:", err);
    return sendResponse(res, 500, {
      success: false,
      verified: false,
      error: err?.message || "Payment verification error."
    });
  }
}
