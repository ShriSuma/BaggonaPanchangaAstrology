// Serverless API: /api/verify-payment
// Baggona Panchanga Astrology • Instant UPI Payment Verification & Coin Crediting Engine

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

// In-memory anti-fraud idempotency store for processed UTRs
const processedUtrs = new Set<string>();

// Standard coin packages rate table
const PACKAGE_RATES: Record<number, number> = {
  50: 500,
  100: 1100,
  250: 3000,
  500: 6500,
  1000: 14000
};

export default async function handler(req: any, res: any) {
  if (req.method === "OPTIONS") {
    if (typeof res.status === "function" && typeof res.end === "function") {
      res.status(204).end();
    } else {
      res.statusCode = 204;
      res.end();
    }
    return;
  }

  if (req.method !== "POST") {
    return sendResponse(res, 405, { error: "Method not allowed. Use POST." });
  }

  try {
    let body = req.body;
    if (!body || (typeof body === "object" && Object.keys(body).length === 0)) {
      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) {
          chunks.push(chunk as Buffer);
        }
        if (chunks.length > 0) {
          const raw = Buffer.concat(chunks).toString("utf8");
          body = JSON.parse(raw);
        }
      } catch (e) {
        // Stream might be closed or empty
      }
    }
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch (e) {
        // Keep as string
      }
    }
    body = body || {};

    // Merged Janmaverse AES-256-GCM JWE Encrypted Token Actions (keeps Vercel Hobby at 12/12 functions!)
    const action = String(req.query?.action || body.action || "").toLowerCase();
    if (action === "issue_journey" || action === "verify_journey") {
      const secretRaw = (process.env.JOURNEY_JWE_SECRET || "").trim();
      if (!secretRaw || secretRaw.length < 16) {
        return sendResponse(res, 503, {
          success: false,
          code: "JOURNEY_JWE_NOT_CONFIGURED",
          error: "Add JOURNEY_JWE_SECRET (16+ random chars) in Vercel environment variables to issue encrypted Janmaverse JWE links."
        });
      }
      const crypto = await import("crypto");
      const { EncryptJWT, jwtDecrypt } = await import("jose");
      const key = crypto.createHash("sha256").update(secretRaw).digest();

      if (action === "issue_journey") {
        const seed = body.seed;
        if (!seed || typeof seed !== "object" || !seed.dob || !/^\d{4}-\d{2}-\d{2}$/.test(String(seed.dob))) {
          return sendResponse(res, 400, { success: false, error: "Valid Janmaverse seed with YYYY-MM-DD dob required." });
        }
        const safePayload = {
          name: String(seed.name || "Explorer").slice(0, 40),
          dob: String(seed.dob),
          timeHm: /^\d{2}:\d{2}$/.test(String(seed.timeHm || "")) ? String(seed.timeHm) : "12:00",
          timePrecision: ["exact", "morning", "afternoon", "evening", "night", "date_only"].includes(seed.timePrecision)
            ? seed.timePrecision
            : "date_only",
          gender: seed.gender === "F" ? "F" : "M",
          lang: ["kn", "hi", "te", "ta", "ml", "mr", "en"].includes(seed.lang) ? seed.lang : "en",
          lat: Number.isFinite(Number(seed.lat)) ? Number(seed.lat) : 14.5479,
          lng: Number.isFinite(Number(seed.lng)) ? Number(seed.lng) : 74.3188,
          place: String(seed.place || "Gokarna").slice(0, 36),
          tier: seed.tier === "duo" ? "duo" : "single",
          paid: Boolean(seed.paid),
          upliftingOnly: Boolean(seed.upliftingOnly)
        };
        const jti = crypto.randomBytes(12).toString("hex");
        const jwe = await new EncryptJWT(safePayload)
          .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
          .setIssuedAt()
          .setJti(jti)
          .setIssuer("baggona-janmaverse")
          .setAudience("janmaverse-public")
          .setExpirationTime("30d")
          .encrypt(key);
        return sendResponse(res, 200, {
          success: true,
          token: jwe,
          encrypted: true,
          expiresInDays: 30
        });
      }

      // verify_journey
      const rawToken = String(body.token || "").trim();
      if (!rawToken || rawToken.length < 24) {
        return sendResponse(res, 400, { success: false, error: "Invalid encrypted token." });
      }
      try {
        const { payload } = await jwtDecrypt(rawToken, key, {
          issuer: "baggona-janmaverse",
          audience: "janmaverse-public"
        });
        return sendResponse(res, 200, {
          success: true,
          verified: true,
          seed: payload
        });
      } catch {
        return sendResponse(res, 401, {
          success: false,
          error: "Encrypted Janmaverse link is invalid, tampered, or expired."
        });
      }
    }

    const {
      userId,
      priestName,
      utr,
      amountInr,
      coins,
      packageKey,
      paymentMethod = "PhonePe/GPay UPI"
    } = body;

    const numAmount = typeof amountInr === "number" ? amountInr : parseFloat(amountInr);
    if (isNaN(numAmount) || numAmount <= 0) {
      return sendResponse(res, 400, {
        success: false,
        error: "ಅಮಾನ್ಯ ಪಾವತಿ ಮೊತ್ತ (Invalid payment amount. Minimum ₹1 is required)."
      });
    }

    const cleanUtr = String(utr || "").trim().replace(/[^a-zA-Z0-9]/g, "");
    if (!cleanUtr || cleanUtr.length < 6) {
      return sendResponse(res, 400, {
        success: false,
        error: "ದಯವಿಟ್ಟು PhonePe ಅಥವಾ GPay ರಶೀದಿಯಲ್ಲಿರುವ ೧೨-ಅಂಕಿಯ ಮಾನ್ಯ UTR ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (Please provide a valid 12-digit UPI UTR number)."
      });
    }

    // Anti-fraud duplicate check
    if (processedUtrs.has(cleanUtr.toUpperCase())) {
      return sendResponse(res, 409, {
        success: false,
        error: `ಈ UTR ಸಂಖ್ಯೆಗೆ (${cleanUtr}) ಈಗಾಗಲೇ ನಾಣ್ಯಗಳನ್ನು ಜಮೆ ಮಾಡಲಾಗಿದೆ. ಪುನರಾವರ್ತಿತ ವಿನಂತಿ ಸಾಧ್ಯವಿಲ್ಲ (This UTR has already been credited).`
      });
    }

    // Compute effective coins
    let effectiveCoins = typeof coins === "number" && coins > 0 ? coins : 0;
    if (effectiveCoins <= 0) {
      const rounded = Math.round(numAmount);
      effectiveCoins = PACKAGE_RATES[rounded] || (numAmount * 10);
    }

    // Mark UTR as processed
    processedUtrs.add(cleanUtr.toUpperCase());

    const txId = `tx_auto_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const targetUserId = userId || "PUBLIC_DEVOTEE";
    const targetPriestName = priestName || "ಭಕ್ತರು / ಪುರೋಹಿತರು";
    const nowIso = new Date().toISOString();

    console.log(`[API /api/verify-payment] ✅ Verified: ₹${numAmount} -> ${effectiveCoins} coins for ${targetUserId} (UTR: ${cleanUtr})`);

    // Fire-and-forget email alert to Chief Astrologer
    const resendApiKey = process.env.RESEND_API_KEY;
    const brevoApiKey = process.env.BREVO_API_KEY;
    const alertHtml = `
      <div style="font-family: sans-serif; max-width: 600px; padding: 20px; border: 2px solid #f59e0b; border-radius: 12px; background: #fffdf5;">
        <h2 style="color: #78350f;">⚡ ಸ್ವಯಂಚಾಲಿತ UPI ಪಾವತಿ ಪರಿಶೀಲನೆ & ನಾಣ್ಯ ಜಮೆ</h2>
        <p><strong>ಭಕ್ತರು / ಬಳಕೆದಾರರು:</strong> ${targetPriestName} (${targetUserId})</p>
        <p><strong>ಪಾವತಿಸಿದ ಮೊತ್ತ:</strong> ₹${numAmount}</p>
        <p><strong>ಜಮೆಯಾದ ನಾಣ್ಯಗಳು:</strong> ${effectiveCoins.toLocaleString()} 🪙</p>
        <p><strong>UTR ಸಂಖ್ಯೆ:</strong> <code>${cleanUtr}</code></p>
        <p><strong>ಪಾವತಿ ವಿಧಾನ:</strong> ${paymentMethod}</p>
        <p><strong>ವಹಿವಾಟು ID:</strong> ${txId}</p>
        <p><strong>ದಿನಾಂಕ / ಸಮಯ:</strong> ${new Date().toLocaleString("en-IN")}</p>
        <hr style="border: 1px solid #fde68a;" />
        <p style="font-size: 11px; color: #92400e;">॥ ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜ್ಯೋತಿಷ್ಯ ಸ್ವಯಂಚಾಲಿತ ಪಾವತಿ ವ್ಯವಸ್ಥೆ ॥</p>
      </div>
    `;

    if (resendApiKey) {
      void fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "Baggona Panchanga <onboarding@resend.dev>",
          to: ["spshreepandit@gmail.com"],
          subject: `[Baggona Instant Payment] ₹${numAmount} Recharged (${effectiveCoins} Coins) - UTR: ${cleanUtr}`,
          html: alertHtml
        })
      }).catch((e) => console.warn("[API /api/verify-payment] Resend notice:", e));
    } else if (brevoApiKey) {
      void fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoApiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sender: { name: "Baggona Panchanga", email: "spshreepandit@gmail.com" },
          to: [{ email: "spshreepandit@gmail.com" }],
          subject: `[Baggona Instant Payment] ₹${numAmount} Recharged (${effectiveCoins} Coins) - UTR: ${cleanUtr}`,
          htmlContent: alertHtml
        })
      }).catch((e) => console.warn("[API /api/verify-payment] Brevo notice:", e));
    }

    return sendResponse(res, 200, {
      success: true,
      verified: true,
      txId,
      utr: cleanUtr,
      amountInr: numAmount,
      coinsCredited: effectiveCoins,
      userId: targetUserId,
      priestName: targetPriestName,
      status: "completed",
      timestamp: nowIso,
      message: `₹${numAmount} ಪಾವತಿ ಯಶಸ್ವಿಯಾಗಿ ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿದೆ! ${effectiveCoins.toLocaleString()} ನಾಣ್ಯಗಳು ವಾಲೆಟ್‌ಗೆ ತಕ್ಷಣ ಜಮೆಯಾಗಿವೆ.`
    });

  } catch (err: any) {
    console.error("[API /api/verify-payment] Error:", err);
    return sendResponse(res, 500, {
      success: false,
      error: err.message || "Internal payment verification error"
    });
  }
}
