"""
Self-Hosted IndicF5 Zero-Shot Priest Voice Cloning Server (FastAPI)
Model: ai4bharat/IndicF5 (MIT License — supports Kannada, Hindi, Telugu, Tamil, Malayalam, Marathi + English)

Endpoint:
  POST /tts-clone
  JSON body: { "text": "...", "lang": "kn", "voice_id": "...", "ref_audio_url": "...", "ref_audio_base64": "...", "ref_text": "..." }
  Returns: audio/wav bytes
"""

import base64
import io
import os
import tempfile
from typing import Optional

import numpy as np
import requests
import soundfile as sf
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from transformers import AutoModel

MODEL_REPO = os.getenv("INDICF5_MODEL_REPO", "ai4bharat/IndicF5")
API_KEY = os.getenv("INDICF5_API_KEY", "").strip()

app = FastAPI(title="Baggona IndicF5 Voice Clone Server", version="1.0.0")
_model = None


def get_model():
    global _model
    if _model is None:
        _model = AutoModel.from_pretrained(MODEL_REPO, trust_remote_code=True)
    return _model


class CloneRequest(BaseModel):
    text: str
    lang: str = "kn"
    voice_id: str = "custom_priest"
    ref_audio_url: Optional[str] = None
    ref_audio_base64: Optional[str] = None
    ref_text: str = ""


@app.get("/health")
def health():
    return {"ok": True, "model": MODEL_REPO}


@app.post("/tts-clone")
def tts_clone(req: CloneRequest, authorization: Optional[str] = Header(default=None)):
    if API_KEY and authorization != f"Bearer {API_KEY}":
        raise HTTPException(status_code=401, detail="Unauthorized")

    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Empty text")

    if not req.ref_audio_url and not req.ref_audio_base64:
        raise HTTPException(status_code=400, detail="Provide ref_audio_url or ref_audio_base64")

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as ref_file:
        if req.ref_audio_base64:
            payload = req.ref_audio_base64.split(",", 1)[-1]
            ref_file.write(base64.b64decode(payload))
        else:
            r = requests.get(req.ref_audio_url, timeout=20)
            r.raise_for_status()
            ref_file.write(r.content)
        ref_file.flush()

        model = get_model()
        audio = model(
            req.text.strip(),
            ref_audio_path=ref_file.name,
            ref_text=req.ref_text.strip(),
        )
        if isinstance(audio, np.ndarray) and audio.dtype == np.int16:
            audio = audio.astype(np.float32) / 32768.0

        buf = io.BytesIO()
        sf.write(buf, np.asarray(audio, dtype=np.float32), samplerate=24000, format="WAV")
        return Response(content=buf.getvalue(), media_type="audio/wav")
