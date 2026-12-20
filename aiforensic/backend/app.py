"""
app.py - FastAPI Backend for Deepfake Detection
Converted from the Streamlit app (src/streamlit_app.py) to a production FastAPI server.

Endpoints:
  POST /predict-image  — accepts jpg/jpeg/png
  POST /predict-video  — accepts mp4/avi/mov
  GET  /health         — health check

CORS is enabled for http://localhost:5173 (Vite dev server).
"""

import os
import tempfile
import shutil
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from PIL import Image
import io

from model import load_model, predict_image, predict_video

# ================================================
# MODEL STATE (module-level, loaded once)
# ================================================
model = None
device = None

# ================================================
# LIFESPAN — load model on startup (FastAPI 0.93+)
# ================================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, device
    print("[STARTUP] Loading EfficientNet-B4 model...")
    model, device = load_model()
    print("[STARTUP] Model ready.")
    yield
    # Shutdown cleanup (nothing needed for inference-only model)
    print("[SHUTDOWN] Server shutting down.")

# ================================================
# APP INITIALIZATION
# ================================================
app = FastAPI(
    title="Deepfake Detection API",
    description="EfficientNet-B4 based deepfake detection for images and videos.",
    version="1.0.0",
    lifespan=lifespan,
)

# ================================================
# CORS — allow Vite dev server & production
# ================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ================================================
# RESPONSE SCHEMAS
# ================================================
class ImageResult(BaseModel):
    result: str
    confidence: float

class VideoResult(BaseModel):
    result: str
    confidence: float
    fake_frames: float
    real_frames: float


# ================================================
# ALLOWED FILE TYPES
# ================================================
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png"}
ALLOWED_IMAGE_EXTS  = {".jpg", ".jpeg", ".png"}

ALLOWED_VIDEO_TYPES = {"video/mp4", "video/avi", "video/quicktime", "video/x-msvideo"}
ALLOWED_VIDEO_EXTS  = {".mp4", ".avi", ".mov"}


# ================================================
# HEALTH CHECK
# ================================================
@app.get("/health")
async def health():
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "device": str(device) if device else "not loaded",
    }


# ================================================
# POST /predict-image
# ================================================
@app.post("/predict-image", response_model=ImageResult)
async def predict_image_endpoint(file: UploadFile = File(...)):
    """
    Accept an image (jpg/jpeg/png) and return REAL/FAKE with confidence.
    """
    # Validate file extension
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type '{ext}'. Allowed: jpg, jpeg, png"
        )

    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded yet. Try again shortly.")

    # Read image bytes → PIL Image
    try:
        contents = await file.read()
        pil_img = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Cannot read image: {str(e)}")

    # Run inference
    label, conf = predict_image(pil_img, model, device)

    return ImageResult(result=label, confidence=round(conf, 2))


# ================================================
# POST /predict-video
# ================================================
@app.post("/predict-video", response_model=VideoResult)
async def predict_video_endpoint(file: UploadFile = File(...)):
    """
    Accept a video (mp4/avi/mov), analyze every 10th frame,
    and return REAL/FAKE with frame statistics.
    Temp file is deleted after processing.
    """
    # Validate file extension
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_VIDEO_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type '{ext}'. Allowed: mp4, avi, mov"
        )

    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded yet. Try again shortly.")

    # Write video to a named temp file so OpenCV can open it
    tmp_path = None
    try:
        suffix = ext if ext else ".mp4"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp_path = tmp.name
            contents = await file.read()
            tmp.write(contents)

        # Run video inference
        verdict, confidence, fake_pct, real_pct = predict_video(tmp_path, model, device)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Video processing error: {str(e)}")

    finally:
        # Always clean up temp file
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)

    return VideoResult(
        result=verdict,
        confidence=round(confidence, 2),
        fake_frames=round(fake_pct, 2),
        real_frames=round(real_pct, 2),
    )
