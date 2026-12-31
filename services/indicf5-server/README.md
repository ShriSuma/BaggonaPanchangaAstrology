# Self-Hosted IndicF5 Zero-Shot Priest Voice Cloning Server

Uses **`ai4bharat/IndicF5`** (MIT License, IIT Madras) for native zero-shot voice cloning across **Kannada, Hindi, Telugu, Tamil, Malayalam, Marathi, and Indian English** from a single 5–15 second reference clip + transcript.

## Why Separate GPU Hosting?
Vercel Serverless Functions have no GPU and a ~250 MB bundle cap. Deploying this lightweight container on any serverless GPU host (RunPod Serverless, Modal, or Hugging Face Dedicated Inference Endpoint) keeps inference fast (~1–3s per sentence on an L4/T4 GPU) and scales to zero when idle.

## Deploy & Connect
1. Build and deploy this folder on your GPU host (`uvicorn app:app --host 0.0.0.0 --port 8000`).
2. Add environment variables in **Vercel Project Settings**:
   - `INDICF5_SERVER_URL` = `https://your-gpu-endpoint.example.com`
   - `INDICF5_API_KEY` = *(optional secret matching container env var)*
3. In **Baggona Voice Studio** (`/voice-studio`), record your priest clip, choose backend **`IndicF5 Self-Hosted GPU`**, save the Voice ID, and share any `?voiceId=<your_id>` link!
