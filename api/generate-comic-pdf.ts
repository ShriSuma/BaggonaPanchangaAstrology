export const config = {
  maxDuration: 300,
};

function scrubBootstrapError(input: unknown): string {
  const raw = input instanceof Error ? input.message : String(input ?? "Unknown error");
  return raw
    .replace(/AIza[0-9A-Za-z_-]{16,}/g, "[REDACTED_KEY]")
    .replace(/\b(?:gsk_|hf_|re_|sk-|rk_|pk_)[0-9A-Za-z_-]{10,}\b/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[0-9A-Za-z._-]{10,}/gi, "Bearer [REDACTED]")
    .replace(/([?&](?:key|token|secret|apiKey)=)[^&\s]+/gi, "$1[REDACTED]")
    .slice(0, 140);
}

function sendSafeBootstrapError(res: any, statusCode: number, err: unknown): void {
  if (!res || res.writableEnded || res.finished) return;
  const errCode =
    err && typeof err === "object" && "code" in err && typeof (err as { code?: unknown }).code === "string"
      ? (err as { code: string }).code
      : "";
  const safeReason = scrubBootstrapError(err);
  const clientMsg = errCode
    ? `Comic engine unavailable (${errCode}): ${safeReason}`
    : `Comic engine unavailable: ${safeReason || "please retry shortly."}`;

  if (!res.headersSent) {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: clientMsg }));
    return;
  }
  try {
    res.write(`event: error\n`);
    res.write(`data: ${JSON.stringify({ stage: "error", error: clientMsg })}\n\n`);
    res.end();
  } catch {
    // Ignore already-closed socket
  }
}

export default async function handler(req: any, res: any) {
  let handleGenerateComicPdfRequest: ((req: any, res: any) => Promise<void>) | undefined;
  try {
    const loaded = (await import("../lib/comicPipelineServer.cjs")) as {
      handleGenerateComicPdfRequest?: (req: any, res: any) => Promise<void>;
      default?: {
        handleGenerateComicPdfRequest?: (req: any, res: any) => Promise<void>;
      };
    };
    handleGenerateComicPdfRequest =
      loaded.handleGenerateComicPdfRequest || loaded.default?.handleGenerateComicPdfRequest;
    if (typeof handleGenerateComicPdfRequest !== "function") {
      throw new Error("Comic pipeline handler export missing from server bundle");
    }
  } catch (err) {
    console.error("[api/generate-comic-pdf] Bootstrap error:", scrubBootstrapError(err));
    sendSafeBootstrapError(res, 503, err);
    return;
  }

  try {
    return await handleGenerateComicPdfRequest(req, res);
  } catch (err) {
    console.error("[api/generate-comic-pdf] Unhandled handler error:", scrubBootstrapError(err));
    sendSafeBootstrapError(res, 503, err);
  }
}
