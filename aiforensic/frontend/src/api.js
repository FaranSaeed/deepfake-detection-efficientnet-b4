/**
 * api.js — Axios utilities for Deepfake Detection API
 * Backend: http://localhost:8000
 */

import axios from "axios";

const BASE_URL = "http://localhost:8000";

// Shared axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 120000, // 2 minutes — videos can take a while
});

/**
 * Analyze an image file.
 * @param {File} file
 * @returns {Promise<{ result: string, confidence: number }>}
 */
export async function analyzeImage(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/predict-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}

/**
 * Analyze a video file.
 * @param {File} file
 * @param {function} onProgress - optional callback (not supported by FastAPI yet, placeholder)
 * @returns {Promise<{ result: string, confidence: number, fake_frames: number, real_frames: number }>}
 */
export async function analyzeVideo(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/predict-video", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(pct);
      }
    },
  });

  return response.data;
}

/**
 * Health check — verify backend is running.
 * @returns {Promise<{ status: string, model_loaded: boolean, device: string }>}
 */
export async function checkHealth() {
  const response = await api.get("/health");
  return response.data;
}

export default api;
