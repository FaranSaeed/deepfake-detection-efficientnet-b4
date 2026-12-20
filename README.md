# Deepfake Detection with EfficientNet-B4 + AiForensic

![Python](https://img.shields.io/badge/Python-3.9+-3776AB?logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?logo=pytorch&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React%20%2B%20Vite-61DAFB?logo=react&logoColor=black)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

A real-vs-fake face classifier built on **EfficientNet-B4** with two-phase transfer learning, shipped as two apps:

- **Streamlit app:** upload an image or video and get a REAL/FAKE verdict.
- **AiForensic:** a full-stack web app (FastAPI backend + React/Vite frontend) running the same model.

I designed and built the whole project: data sampling, training, evaluation, the Streamlit app and the AiForensic web app.

---

## Results

On a held-out test set of **1,499 images** that the model never saw during training or checkpoint selection:

| Metric | Score |
|---|---|
| Accuracy  | **96.40%** |
| Precision | 97.19% |
| Recall    | 95.31% |
| F1-score  | 96.24% |
| AUC-ROC   | **99.17%** |

Precision, recall and F1 are computed with **REAL** as the positive class.

| | Predicted FAKE | Predicted REAL |
|---|---|---|
| **Actual FAKE** | 754 | 20 |
| **Actual REAL** | 34 | 691 |

![Confusion matrix and ROC curve](results/confusion_matrix_roc.png)
![Training curves](results/training_curves.png)

### Honest notes on these numbers
- An earlier version scored **99%+**, but that result was inflated by identity bias. I rebuilt the dataset with diversity-aware sampling and re-ran everything to get the 96.40% above.
- The 70/15/15 split is a **random split over frames**, not over people. With 5 frames per person, the same person can still appear in both train and test, so this score likely overestimates performance on completely unseen people. A person-level split is the natural next step.
- Frames come from one dataset (FakeAVCeleb), so results on other deepfake generators or real-world video may be lower.

---

## Method

**Data:** [FakeAVCeleb v1.2](https://github.com/DASH-Lab/FakeAVCeleb). Diversity-aware sampling of 5 frames per person across 999 people → **9,987 images** (4,995 real / 4,992 fake), resized to 256×256.

**Model:** EfficientNet-B4 (ImageNet-pretrained, torchvision) with a new 2-class head.

**Training** (Google Colab, Tesla T4):
| | Phase 1 | Phase 2 |
|---|---|---|
| Trainable | classifier head only | last 5 feature blocks + head |
| Epochs | 5 | 20 |
| Optimizer | Adam, lr 1e-3 | Adam, lr 1e-5 |
| Scheduler | ReduceLROnPlateau | ReduceLROnPlateau |

Loss: cross-entropy with label smoothing 0.1. Augmentation: horizontal flip, ±15° rotation, brightness/contrast jitter. Batch size 32. The best checkpoint was chosen on validation accuracy (best: 95.19%).

**Video inference:** OpenCV reads every 10th frame, each frame is classified, and a **majority vote** gives the final verdict.

---

## Data

The dataset is **not included**. FakeAVCeleb must be requested from its authors:
👉 https://github.com/DASH-Lab/FakeAVCeleb

The notebook expects a zip with `real/` and `fake/` folders. Update `zip_path` in the notebook to point to your copy.

---

## Repository structure

```
deepfake-detection-efficientnet-b4/
├── notebooks/
│   └── deepfake_efficientnet_b4_training.ipynb   # data checks, 2-phase training, evaluation
├── src/
│   └── streamlit_app.py                          # Streamlit app (image + video)
├── aiforensic/
│   ├── backend/                                  # FastAPI: /predict-image, /predict-video, /health
│   └── frontend/                                 # React + Vite + Tailwind UI
├── results/                                      # confusion matrix, ROC, training curves
├── weights/                                      # put best_model_final.pth here (not in git)
├── requirements.txt
├── LICENSE
└── README.md
```

---

## How to run

### 1. Get the code and the model
```bash
git clone https://github.com/FaranSaeed/deepfake-detection-efficientnet-b4.git
cd deepfake-detection-efficientnet-b4

mkdir weights
curl -L -o weights/best_model_final.pth https://github.com/FaranSaeed/deepfake-detection-efficientnet-b4/releases/download/v1.0/best_model_final.pth
```

### 2a. Streamlit app
```bash
pip install -r requirements.txt
streamlit run src/streamlit_app.py
```

### 2b. AiForensic web app
**Backend** (terminal 1):
```bash
cd aiforensic/backend
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```
API docs: http://localhost:8000/docs

**Frontend** (terminal 2):
```bash
cd aiforensic/frontend
npm install
npm run dev
```
Open http://localhost:5173 and go to **Detect**.

The Login / Sign-up / Profile pages are UI only. They are not connected to an authentication backend.

---

## License

MIT. See [LICENSE](LICENSE).
