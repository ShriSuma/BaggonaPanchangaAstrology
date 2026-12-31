/**
 * Unified Indic TTS & Self-Hosted Voice Cloning Serverless Function
 * Merged into a single function to stay within Vercel Hobby FREE tier's 12-function limit:
 *  - POST /api/indic-tts                      → Default Indic TTS server stream
 *  - POST /api/indic-tts?action=clone         → Proxy to self-hosted ai4bharat/IndicF5 GPU server
 *  - POST /api/voice-clone-tts (via rewrite)  → Aliases to ?action=clone
 */

async function handleVoiceClone(req: any, res: any) {
  const serverUrl = (process.env.INDICF5_SERVER_URL || "").trim().replace(/\/+$/, "");
  if (!serverUrl) {
    return res.status(503).json({
      error:
        "INDICF5_SERVER_URL is not configured yet. Deploy services/indicf5-server/ to a GPU host (RunPod / Modal / HF) and add INDICF5_SERVER_URL in Vercel env vars.",
      code: "INDICF5_NOT_CONFIGURED"
    });
  }

  const { text, lang = "kn", voice_id, ref_audio_url, ref_audio_base64, ref_text } = req.body || {};
  if (!text || typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "Text string is required" });
  }
  if (!ref_audio_url && !ref_audio_base64) {
    return res.status(400).json({
      error:
        "Reference audio (ref_audio_url or ref_audio_base64) is required for zero-shot IndicF5 cloning"
    });
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };
  const apiKey = (process.env.INDICF5_API_KEY || "").trim();
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), 55000) : null;

  try {
    const upstream = await fetch(`${serverUrl}/tts-clone`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        text: text.trim().slice(0, 1200),
        lang,
        voice_id: voice_id || "custom_priest",
        ref_audio_url: ref_audio_url || undefined,
        ref_audio_base64: ref_audio_base64 || undefined,
        ref_text: typeof ref_text === "string" ? ref_text.trim() : ""
      }),
      signal: controller?.signal
    });
    if (timeout) clearTimeout(timeout);

    if (!upstream.ok) {
      const msg = await upstream.text().catch(() => `Upstream status ${upstream.status}`);
      return res.status(upstream.status).json({ error: msg.slice(0, 500) });
    }

    const contentType = upstream.headers.get("content-type") || "audio/wav";
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "private, max-age=86400");
    return res.status(200).send(buf);
  } catch (err) {
    if (timeout) clearTimeout(timeout);
    console.error("[api/indic-tts?action=clone] Proxy error:", err);
    return res.status(502).json({
      error: err instanceof Error ? err.message : String(err)
    });
  }
}

export default async function handler(req: any, res: any) {
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const action = String(req.query?.action || req.body?.action || "").toLowerCase();
  if (action === "clone") {
    return handleVoiceClone(req, res);
  }

  const { text, lang = "kn" } = req.body || {};
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Text string required" });
  }

  try {
    const { generateIndicTtsAudioServer } = await import("../lib/indicTtsCore.mjs");
    const audioUrl = await generateIndicTtsAudioServer(text, lang);
    return res.status(200).json({ audioUrl });
  } catch (err) {
    console.error("[api/indic-tts] Error:", err);
    return res.status(502).json({ error: err instanceof Error ? err.message : String(err) });
  }
}
