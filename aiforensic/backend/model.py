"""
model.py - EfficientNet-B4 Deepfake Detection Model
Extracted from src/streamlit_app.py and adapted for FastAPI.
Model is loaded ONCE at startup and reused for every request.
"""

import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import cv2
import numpy as np
import os

# ================================================
# IMAGE TRANSFORM (identical to original)
# ================================================
transform = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# ================================================
# MODEL PATH
# ================================================
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "weights", "best_model_final.pth")

# ================================================
# LOAD MODEL — called once at startup
# ================================================
def load_model():
    """
    Load EfficientNet-B4 with custom 2-class classifier head.
    Supports CUDA if available, otherwise runs on CPU.
    """
    model = models.efficientnet_b4(weights=None)
    num_features = model.classifier[1].in_features
    model.classifier[1] = nn.Linear(num_features, 2)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    model.load_state_dict(
        torch.load(MODEL_PATH, map_location=device, weights_only=False)
    )
    model = model.to(device)
    model.eval()

    print(f"[MODEL] EfficientNet-B4 loaded on: {str(device).upper()}")
    return model, device


# ================================================
# PREDICT SINGLE IMAGE
# ================================================
def predict_image(pil_img: Image.Image, model, device):
    """
    Run inference on a single PIL image.

    Returns:
        label (str): "REAL" or "FAKE"
        conf  (float): confidence percentage (0-100)
    """
    img_tensor = transform(pil_img).unsqueeze(0).to(device)

    with torch.no_grad():
        output = model(img_tensor)
        prob = torch.softmax(output, dim=1)
        confidence, predicted = prob.max(1)

    label = "REAL" if predicted.item() == 1 else "FAKE"
    conf = confidence.item() * 100
    return label, conf


# ================================================
# PREDICT VIDEO
# ================================================
def predict_video(video_path: str, model, device):
    """
    Analyze every 10th frame of a video.
    Returns aggregate verdict with frame statistics.

    Returns:
        verdict    (str):   "REAL", "FAKE", or "UNKNOWN"
        confidence (float): percentage confidence
        fake_pct   (float): % of frames classified FAKE
        real_pct   (float): % of frames classified REAL
    """
    cap = cv2.VideoCapture(video_path)
    total_frames = 0
    fake_count = 0
    real_count = 0
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    frame_idx = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        # Analyze every 10th frame — matches original logic
        if frame_idx % 10 == 0:
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(frame_rgb)
            label, conf = predict_image(pil_img, model, device)

            if label == "FAKE":
                fake_count += 1
            else:
                real_count += 1
            total_frames += 1

        frame_idx += 1

    cap.release()

    if total_frames == 0:
        return "UNKNOWN", 0.0, 0.0, 0.0

    fake_pct = (fake_count / total_frames) * 100
    real_pct = (real_count / total_frames) * 100

    if fake_count > real_count:
        verdict = "FAKE"
        confidence = fake_pct
    else:
        verdict = "REAL"
        confidence = real_pct

    return verdict, confidence, fake_pct, real_pct
