import streamlit as st
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import cv2
import numpy as np
import tempfile
import os
from pathlib import Path

# ================================================
# PAGE CONFIG
# ================================================
st.set_page_config(
    page_title="Deepfake Detector",
    page_icon="🔍",
    layout="centered"
)

# ================================================
# LOAD MODEL
# ================================================
@st.cache_resource
def load_model():
    model = models.efficientnet_b4(weights=None)
    num_features = model.classifier[1].in_features
    model.classifier[1] = nn.Linear(num_features, 2)
    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )
    model.load_state_dict(torch.load(
        Path(__file__).resolve().parent.parent / "weights" / "best_model_final.pth",
        map_location=device
    ))
    model = model.to(device)
    model.eval()
    return model, device

# ================================================
# TRANSFORM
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
# PREDICT SINGLE IMAGE
# ================================================
def predict_image(img, model, device):
    img_tensor = transform(img).unsqueeze(0).to(device)
    with torch.no_grad():
        output     = model(img_tensor)
        prob       = torch.softmax(output, dim=1)
        confidence, predicted = prob.max(1)
    label = "REAL" if predicted.item() == 1 else "FAKE"
    conf  = confidence.item() * 100
    return label, conf

# ================================================
# PREDICT VIDEO
# ================================================
def predict_video(video_path, model, device):
    cap          = cv2.VideoCapture(video_path)
    total_frames = 0
    fake_count   = 0
    real_count   = 0
    total        = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    progress = st.progress(0)
    status   = st.empty()
    frame_idx = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_idx % 10 == 0:
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            pil_img   = Image.fromarray(frame_rgb)
            label, conf = predict_image(pil_img, model, device)

            if label == "FAKE":
                fake_count += 1
            else:
                real_count += 1
            total_frames += 1

            progress_val = min(frame_idx / max(total, 1), 1.0)
            progress.progress(progress_val)
            status.text(
                f"Analyzing frame {frame_idx}/{total}..."
            )

        frame_idx += 1

    cap.release()
    progress.progress(1.0)
    status.text("Analysis complete!")

    if total_frames == 0:
        return "UNKNOWN", 0, 0, 0

    fake_pct = (fake_count / total_frames) * 100
    real_pct = (real_count / total_frames) * 100

    if fake_count > real_count:
        verdict    = "FAKE"
        confidence = fake_pct
    else:
        verdict    = "REAL"
        confidence = real_pct

    return verdict, confidence, fake_pct, real_pct

# ================================================
# UI LAYOUT
# ================================================
st.markdown("""
    <h1 style="text-align:center; color:#2c3e50;">
    Deepfake Detection System
    </h1>
    <p style="text-align:center; color:#7f8c8d;">
    Powered by EfficientNet-B4 | Accuracy: 96.40%
    </p>
    <hr>
""", unsafe_allow_html=True)

with st.spinner("Loading AI model..."):
    model, device = load_model()

st.success(f"Model ready! Running on: {str(device).upper()}")

st.markdown("## Upload File for Detection")
file_type = st.radio(
    "Select input type:",
    ["Image", "Video"],
    horizontal=True
)

# ------------------------------------------------
# IMAGE DETECTION
# ------------------------------------------------
if file_type == "Image":
    uploaded = st.file_uploader(
        "Upload a face image",
        type=["jpg", "jpeg", "png"]
    )

    if uploaded is not None:
        img = Image.open(uploaded).convert("RGB")

        col1, col2 = st.columns([1, 1])
        with col1:
            st.image(img, caption="Uploaded Image",
                     use_column_width=True)

        with st.spinner("Analyzing image..."):
            label, conf = predict_image(img, model, device)

        with col2:
            st.markdown("### Detection Result")
            if label == "FAKE":
                st.error("FAKE DETECTED")
                st.markdown(f"### Confidence: {conf:.2f}%")
                st.markdown("This image appears to be **AI generated or manipulated.**")
            else:
                st.success("REAL - AUTHENTIC")
                st.markdown(f"### Confidence: {conf:.2f}%")
                st.markdown("This image appears to be **authentic and real.**")

            st.markdown("#### Confidence Level")
            st.progress(conf / 100)

            st.markdown("#### Probability Breakdown")
            if label == "FAKE":
                st.markdown(f"FAKE: {conf:.1f}%")
                st.progress(conf / 100)
                st.markdown(f"REAL: {100-conf:.1f}%")
                st.progress((100 - conf) / 100)
            else:
                st.markdown(f"REAL: {conf:.1f}%")
                st.progress(conf / 100)
                st.markdown(f"FAKE: {100-conf:.1f}%")
                st.progress((100 - conf) / 100)

# ------------------------------------------------
# VIDEO DETECTION
# ------------------------------------------------
else:
    uploaded = st.file_uploader(
        "Upload a video file",
        type=["mp4", "avi", "mov"]
    )

    if uploaded is not None:
        st.video(uploaded)
        st.markdown("---")
        st.markdown("### Analyzing video frames...")

        tfile = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")
        tfile.write(uploaded.read())
        tfile.flush()
        tfile.close()  # release Windows file lock before cv2 opens it

        verdict, confidence, fake_pct, real_pct = \
            predict_video(tfile.name, model, device)

        try:
            os.unlink(tfile.name)
        except PermissionError:
            pass  # safe to ignore; OS temp cleanup handles it eventually

        st.markdown("## Detection Result")

        if verdict == "FAKE":
            st.error(f"FAKE VIDEO DETECTED")
            st.markdown(f"### Confidence: {confidence:.2f}%")
        else:
            st.success(f"REAL VIDEO - AUTHENTIC")
            st.markdown(f"### Confidence: {confidence:.2f}%")

        st.markdown("### Frame-by-Frame Analysis")
        col1, col2, col3 = st.columns(3)
        with col1:
            st.metric("Fake Frames", f"{fake_pct:.1f}%")
        with col2:
            st.metric("Real Frames", f"{real_pct:.1f}%")
        with col3:
            st.metric("Final Verdict", verdict)

        st.progress(confidence / 100)

# ------------------------------------------------
# Footer
# ------------------------------------------------
st.markdown("---")
st.markdown("""
    <p style="text-align:center; color:#95a5a6;">
    Deepfake Detection System — EfficientNet-B4<br>
    Built by Faran Saeed
    </p>
""", unsafe_allow_html=True)