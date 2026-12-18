export const config = {
  maxDuration: 300,
};

function sendSafeJsonError(res: any, statusCode: number, message: string): void {
  if (!res || res.writableEnded || res.finished) return;
  if (!res.headersSent) {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: message }));
    return;
  }
  try {
    res.write(`event: error\n`);
    res.write(`data: ${JSON.stringify({ stage: "error", error: message })}\n\n`);
    res.end();
  } catch {
    // Ignore already-closed socket
  }
}

export default async function handler(req: any, res: any) {
  try {
    const { handleGenerateComicPdfRequest } = await import("../src/comic/comicPipelineServer");
    return await handleGenerateComicPdfRequest(req, res);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[api/generate-comic-pdf] Fatal bootstrap/handler error:", msg);
    sendSafeJsonError(
      res,
      503,
      "Comic generation engine failed to initialize on server. Please retry shortly."
    );
  }
}
