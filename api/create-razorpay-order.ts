// Serverless API: /api/create-razorpay-order
// Baggona Panchanga Astrology • Server-Enforced Canonical Pricing Razorpay Order Creator
import { CANONICAL_PACKAGE_PRICES } from "./payment-webhook";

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

  if (req.method === "GET") {
    const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "").trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    return sendResponse(res, 200, {
      configured: Boolean(keyId && keySecret),
      keyId: keyId ? `${keyId.slice(0, 12)}...` : null
    });
  }

  if (req.method !== "POST") {
    return sendResponse(res, 405, { error: "Method not allowed. Use POST." });
  }

  try {
    const body = await parseJsonBody(req);
    const orderId = String(body.orderId || "").trim();
    const packageType = String(body.packageType || "").trim();
    const devoteeName = String(body.devoteeName || "Public Devotee").trim();
    const tableNumber = String(body.tableNumber || "PUBLIC").trim();
    const requestedAmountInr = Number(body.amountInr || 0);

    if (!orderId) {
      return sendResponse(res, 400, { success: false, error: "Missing orderId." });
    }
    if (!packageType || !(packageType in CANONICAL_PACKAGE_PRICES)) {
      return sendResponse(res, 400, { success: false, error: `Unknown packageType: ${packageType}` });
    }

    const canonicalAmountInr = CANONICAL_PACKAGE_PRICES[packageType];
    if (requestedAmountInr > 0 && requestedAmountInr < canonicalAmountInr) {
      return sendResponse(res, 400, {
        success: false,
        error: `Requested amount (₹${requestedAmountInr}) is below canonical package price (₹${canonicalAmountInr}).`
      });
    }

    const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || "").trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

    if (!keyId || !keySecret) {
      return sendResponse(res, 200, {
        success: false,
        configured: false,
        reason: "RAZORPAY_KEYS_NOT_SET",
        orderId,
        packageType,
        canonicalAmountInr
      });
    }

    const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
    const amountPaise = Math.round(canonicalAmountInr * 100);

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: orderId.slice(0, 40),
        notes: {
          orderId,
          packageType,
          devoteeName: devoteeName.slice(0, 60),
          tableNumber
        }
      })
    });

    const rzpData: any = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok || !rzpData?.id) {
      return sendResponse(res, 502, {
        success: false,
        configured: true,
        error: rzpData?.error?.description || "Failed to create Razorpay order."
      });
    }

    return sendResponse(res, 200, {
      success: true,
      configured: true,
      keyId,
      razorpayOrderId: rzpData.id,
      amount: rzpData.amount || amountPaise,
      amountInr: canonicalAmountInr,
      currency: rzpData.currency || "INR",
      orderId,
      packageType
    });
  } catch (err: any) {
    console.error("[API /api/create-razorpay-order] Error:", err);
    return sendResponse(res, 500, {
      success: false,
      error: err?.message || "Internal order creation error."
    });
  }
}
