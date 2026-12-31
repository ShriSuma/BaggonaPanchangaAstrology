/**
 * Baggona Panchanga — Standalone Locked Public Janmaverse Route (/j/:token & /janmaverse)
 *
 * STRICT END-USER ISOLATION:
 * - NO sidebar, NO top nav, NO admin link, NO studio link, NO internal routes.
 * - Verifies AES-256-GCM JWE tokens server-side via `/api/verify-payment?action=verify_journey`.
 * - Sets `sessionStorage` lock (`baggona_ext_janmaverse_lock_v1`) so visitors cannot back-navigate
 *   into any internal app screen without authenticating.
 */

import React, { useEffect, useState } from "react";
import {
  extractJourneyTokenFromUrl,
  verifyJourneyToken
} from "../features/janmaverse/janmaverseSecurity";
import { buildJanmaverseData, type JanmaverseData } from "../features/janmaverse/janmaverseEngine";
import { JanmaverseExperience } from "../features/janmaverse/JanmaverseExperience";

export default function PublicJanmaversePage(): JSX.Element {
  const [status, setStatus] = useState<"verifying" | "ready" | "invalid">("verifying");
  const [data, setData] = useState<JanmaverseData | null>(null);
  const [checkoutToast, setCheckoutToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem("baggona_ext_janmaverse_lock_v1", "1");
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    const run = async () => {
      const token = extractJourneyTokenFromUrl();
      if (!token) {
        if (!cancelled) setStatus("invalid");
        return;
      }
      const verifiedSeed = await verifyJourneyToken(token);
      if (!verifiedSeed) {
        if (!cancelled) setStatus("invalid");
        return;
      }
      try {
        const computed = buildJanmaverseData(verifiedSeed);
        if (!cancelled) {
          setData(computed);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("invalid");
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "verifying") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#060411] text-amber-200 p-6 text-center">
        <div className="space-y-3">
          <div className="text-4xl animate-pulse">🌌</div>
          <p className="text-sm font-bold tracking-wide">Opening your encrypted Janmaverse...</p>
        </div>
      </div>
    );
  }

  if (status === "invalid" || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#060411] text-[#FFF8E1] p-6 text-center">
        <div className="max-w-sm rounded-3xl border border-amber-300/40 bg-[#120A2A] p-7 space-y-3 shadow-2xl">
          <div className="text-3xl">🔒</div>
          <h1 className="text-lg font-extrabold">Encrypted Link Invalid or Expired</h1>
          <p className="text-xs text-white/75 leading-relaxed">
            Please open the exact personal Janmaverse link shared with you by Sri Baggona Panchanga.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <JanmaverseExperience
        data={data}
        isPublicLocked={true}
        onRequestCheckout={(tier) => {
          const price = tier === "duo" ? "₹299" : "₹199";
          setCheckoutToast(
            `To unlock the ${tier === "duo" ? "Duo Pack" : "Single Pass"} (${price}), please contact Sri Baggona Panchanga via WhatsApp or complete Razorpay checkout.`
          );
          setTimeout(() => setCheckoutToast(null), 5000);
        }}
      />
      {checkoutToast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100000] max-w-sm w-[92%] rounded-2xl bg-amber-300 text-[#0A0614] px-4 py-3 text-xs font-bold shadow-2xl text-center">
          {checkoutToast}
        </div>
      )}
    </>
  );
}
