import { handleGenerateComicPdfRequest } from "../src/comic/comicPipelineServer";
import { redactSecrets } from "../src/comic/security/piiScrubber";

export const config = {
  maxDuration: 300,
};

function sendSafeBootstrapError(res: any, statusCode: number, err: unknown): void {
  if (!res || res.writableEnded || res.finished) return;
  const rawMsg = err instanceof Error ? err.message : String(err ?? "Unknown error");
  const errCode =
    err && typeof err === "object" && "code" in err && typeof (err as { code?: unknown }).code === "string"
      ? (err as { code: string }).code
      : "";
  const safeReason = redactSecrets(rawMsg).slice(0, 140);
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
  try {
    return await handleGenerateComicPdfRequest(req, res);
  } catch (err) {
    console.error("[api/generate-comic-pdf] Unhandled handler error:", redactSecrets(err));
    sendSafeBootstrapError(res, 503, err);
  }
}
