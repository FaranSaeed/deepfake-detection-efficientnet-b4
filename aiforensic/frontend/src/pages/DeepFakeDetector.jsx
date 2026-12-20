import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Image as ImageIcon,
  Video,
  ShieldCheck,
  ShieldX,
  AlertTriangle,
  RefreshCw,
  Activity,
  Cpu,
  BarChart3,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { analyzeImage, analyzeVideo } from "../api";

// ================================================
// CONSTANTS
// ================================================
const MODES = { IMAGE: "image", VIDEO: "video" };
const STATES = { IDLE: "idle", UPLOADING: "uploading", ANALYZING: "analyzing", DONE: "done", ERROR: "error" };

const ALLOWED_IMAGE = ["image/jpeg", "image/png", "image/jpg"];
const ALLOWED_VIDEO = ["video/mp4", "video/avi", "video/quicktime", "video/x-msvideo"];
const ALLOWED_IMAGE_EXT = [".jpg", ".jpeg", ".png"];
const ALLOWED_VIDEO_EXT = [".mp4", ".avi", ".mov"];

// ================================================
// HELPER — ProgressBar
// ================================================
const ProgressBar = ({ value, colorClass = "" }) => (
  <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
    <motion.div
      className={`h-full rounded-full ${colorClass || "bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8]"}`}
      initial={{ width: 0 }}
      animate={{ width: `${Math.min(value, 100)}%` }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    />
  </div>
);

// ================================================
// HELPER — StatCard
// ================================================
const StatCard = ({ label, value, color }) => (
  <div className="glass-card p-4 flex flex-col items-center gap-1 rounded-2xl">
    <span className="text-xs text-gray-400 uppercase tracking-widest">{label}</span>
    <span className={`text-2xl font-bold ${color}`}>{value}</span>
  </div>
);

// ================================================
// IMAGE RESULT PANEL
// ================================================
const ImageResultPanel = ({ result }) => {
  const isFake = result.result === "FAKE";
  const conf = result.confidence;

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Verdict badge */}
      <div className="flex flex-col items-center gap-3">
        {isFake ? (
          <motion.div
            className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#FF3CAC]/15 border border-[#FF3CAC]/40"
            animate={{ boxShadow: ["0 0 16px rgba(255,60,172,0.2)", "0 0 32px rgba(255,60,172,0.5)", "0 0 16px rgba(255,60,172,0.2)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ShieldX className="w-8 h-8 text-[#FF3CAC]" />
            <div>
              <p className="text-2xl font-extrabold text-[#FF3CAC]">FAKE DETECTED</p>
              <p className="text-sm text-gray-400">This image appears AI-generated or manipulated.</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#00E6A8]/15 border border-[#00E6A8]/40"
            animate={{ boxShadow: ["0 0 16px rgba(0,230,168,0.2)", "0 0 32px rgba(0,230,168,0.5)", "0 0 16px rgba(0,230,168,0.2)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ShieldCheck className="w-8 h-8 text-[#00E6A8]" />
            <div>
              <p className="text-2xl font-extrabold text-[#00E6A8]">REAL — AUTHENTIC</p>
              <p className="text-sm text-gray-400">This image appears to be genuine and unaltered.</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Confidence */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-400 flex items-center gap-1"><Activity className="w-4 h-4" /> Confidence Level</span>
          <span className="text-sm font-bold text-white">{conf.toFixed(1)}%</span>
        </div>
        <ProgressBar value={conf} />
      </div>

      {/* Probability Breakdown */}
      <div className="space-y-3">
        <p className="text-sm text-gray-400 flex items-center gap-1"><BarChart3 className="w-4 h-4" /> Probability Breakdown</p>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[#FF3CAC] font-medium flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" /> FAKE
            </span>
            <span className="text-gray-300 font-bold">{isFake ? conf.toFixed(1) : (100 - conf).toFixed(1)}%</span>
          </div>
          <ProgressBar
            value={isFake ? conf : 100 - conf}
            colorClass="bg-[#FF3CAC]"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[#00E6A8] font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> REAL
            </span>
            <span className="text-gray-300 font-bold">{isFake ? (100 - conf).toFixed(1) : conf.toFixed(1)}%</span>
          </div>
          <ProgressBar
            value={isFake ? 100 - conf : conf}
            colorClass="bg-[#00E6A8]"
          />
        </div>
      </div>
    </motion.div>
  );
};

// ================================================
// VIDEO RESULT PANEL
// ================================================
const VideoResultPanel = ({ result }) => {
  const isFake = result.result === "FAKE";

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Verdict */}
      <div className="flex flex-col items-center gap-3">
        {isFake ? (
          <motion.div
            className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#FF3CAC]/15 border border-[#FF3CAC]/40 w-full justify-center"
            animate={{ boxShadow: ["0 0 16px rgba(255,60,172,0.2)", "0 0 32px rgba(255,60,172,0.5)", "0 0 16px rgba(255,60,172,0.2)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ShieldX className="w-8 h-8 text-[#FF3CAC]" />
            <div>
              <p className="text-2xl font-extrabold text-[#FF3CAC]">FAKE VIDEO</p>
              <p className="text-sm text-gray-400">Majority of frames show AI manipulation.</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#00E6A8]/15 border border-[#00E6A8]/40 w-full justify-center"
            animate={{ boxShadow: ["0 0 16px rgba(0,230,168,0.2)", "0 0 32px rgba(0,230,168,0.5)", "0 0 16px rgba(0,230,168,0.2)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ShieldCheck className="w-8 h-8 text-[#00E6A8]" />
            <div>
              <p className="text-2xl font-extrabold text-[#00E6A8]">REAL VIDEO</p>
              <p className="text-sm text-gray-400">Majority of frames appear authentic.</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Overall Confidence */}
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-sm text-gray-400 flex items-center gap-1"><Activity className="w-4 h-4" /> Overall Confidence</span>
          <span className="text-sm font-bold text-white">{result.confidence.toFixed(1)}%</span>
        </div>
        <ProgressBar value={result.confidence} />
      </div>

      {/* Frame Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Fake Frames" value={`${result.fake_frames.toFixed(1)}%`} color="text-[#FF3CAC]" />
        <StatCard label="Real Frames" value={`${result.real_frames.toFixed(1)}%`} color="text-[#00E6A8]" />
        <StatCard label="Verdict" value={result.result} color={isFake ? "text-[#FF3CAC]" : "text-[#00E6A8]"} />
      </div>

      {/* Frame breakdown bars */}
      <div className="space-y-3">
        <p className="text-sm text-gray-400 flex items-center gap-1"><BarChart3 className="w-4 h-4" /> Frame-by-Frame Analysis</p>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[#FF3CAC] font-medium">Fake Frames</span>
            <span className="text-gray-300 font-bold">{result.fake_frames.toFixed(1)}%</span>
          </div>
          <ProgressBar value={result.fake_frames} colorClass="bg-[#FF3CAC]" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[#00E6A8] font-medium">Real Frames</span>
            <span className="text-gray-300 font-bold">{result.real_frames.toFixed(1)}%</span>
          </div>
          <ProgressBar value={result.real_frames} colorClass="bg-[#00E6A8]" />
        </div>
      </div>
    </motion.div>
  );
};

// ================================================
// LOADING SPINNER PANEL
// ================================================
const AnalyzingPanel = ({ mode, uploadPct }) => (
  <motion.div
    className="flex flex-col items-center justify-center gap-6 py-10"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    <div className="relative">
      <div className="w-20 h-20 rounded-full border-4 border-white/10" />
      <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-t-[#FF3CAC] border-r-[#00E6A8] border-transparent animate-spin" />
      <Cpu className="absolute inset-0 m-auto w-8 h-8 text-[#00E6A8]" />
    </div>
    <div className="text-center space-y-1">
      <p className="text-white font-semibold text-lg">
        {uploadPct < 100 ? "Uploading..." : `Analyzing ${mode === MODES.VIDEO ? "video frames" : "image"}...`}
      </p>
      <p className="text-gray-400 text-sm">
        {mode === MODES.VIDEO
          ? "EfficientNet-B4 is scanning every 10th frame. Please wait..."
          : "Running EfficientNet-B4 inference..."}
      </p>
    </div>
    {uploadPct !== null && (
      <div className="w-full max-w-xs space-y-1">
        <ProgressBar value={uploadPct < 100 ? uploadPct : 100} />
        <p className="text-xs text-gray-500 text-center">
          {uploadPct < 100 ? `${uploadPct}% uploaded` : "Processing on model..."}
        </p>
      </div>
    )}
  </motion.div>
);

// ================================================
// MAIN DETECTOR PAGE
// ================================================
const DeepFakeDetector = () => {
  const [mode, setMode] = useState(MODES.IMAGE);
  const [state, setState] = useState(STATES.IDLE);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const allowedExts = mode === MODES.IMAGE ? ALLOWED_IMAGE_EXT : ALLOWED_VIDEO_EXT;
  const allowedTypes = mode === MODES.IMAGE ? ALLOWED_IMAGE : ALLOWED_VIDEO;

  // ---- Reset state ----
  const reset = useCallback(() => {
    setState(STATES.IDLE);
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setUploadPct(0);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  // ---- Switch mode ----
  const switchMode = (newMode) => {
    reset();
    setMode(newMode);
  };

  // ---- Validate file ----
  const validateFile = (f) => {
    const ext = "." + f.name.split(".").pop().toLowerCase();
    if (!allowedExts.includes(ext)) {
      return `Invalid file type. Allowed: ${allowedExts.join(", ")}`;
    }
    if (mode === MODES.VIDEO && f.size > 200 * 1024 * 1024) {
      return "Video file too large. Maximum 200 MB.";
    }
    if (mode === MODES.IMAGE && f.size > 20 * 1024 * 1024) {
      return "Image file too large. Maximum 20 MB.";
    }
    return null;
  };

  // ---- Handle file selection ----
  const handleFileSelect = (f) => {
    if (!f) return;
    const err = validateFile(f);
    if (err) {
      setError(err);
      setState(STATES.ERROR);
      return;
    }
    setError(null);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setState(STATES.IDLE);
    setResult(null);
  };

  const handleInputChange = (e) => {
    const f = e.target.files?.[0];
    if (f) handleFileSelect(f);
  };

  // ---- Drag & drop ----
  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFileSelect(f);
  };

  // ---- Analyze ----
  const handleAnalyze = async () => {
    if (!file) return;
    setResult(null);
    setError(null);
    setState(STATES.ANALYZING);
    setUploadPct(0);

    try {
      let data;
      if (mode === MODES.IMAGE) {
        data = await analyzeImage(file);
      } else {
        data = await analyzeVideo(file, (pct) => setUploadPct(pct));
      }
      setResult(data);
      setState(STATES.DONE);
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        err.message ||
        "Network error. Make sure the backend is running at http://localhost:8000";
      setError(msg);
      setState(STATES.ERROR);
    }
  };

  const isAnalyzing = state === STATES.ANALYZING;
  const isDone = state === STATES.DONE;
  const isError = state === STATES.ERROR;

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E6EEF3] pt-24 pb-20 px-4 md:px-8 relative overflow-hidden">
      {/* Background ambient glows */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#FF3CAC]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#00E6A8]/10 rounded-full blur-3xl" />
      </div>

      {/* PAGE HEADER */}
      <motion.div
        className="text-center mb-12 space-y-3"
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="px-3 py-1 text-xs font-semibold bg-[#FF3CAC]/15 text-[#FF3CAC] rounded-full border border-[#FF3CAC]/30 uppercase tracking-widest">
            EfficientNet-B4 · Accuracy 96.4%
          </span>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
          Deepfake{" "}
          <span className="bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] bg-clip-text text-transparent">
            Detector
          </span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          Upload an image or video. Our AI model will analyze it and tell you if
          it's real or artificially generated.
        </p>
      </motion.div>

      {/* MODE TOGGLE */}
      <motion.div
        className="flex justify-center mb-10"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="flex gap-1 p-1 bg-white/5 border border-white/10 rounded-2xl">
          {[
            { key: MODES.IMAGE, icon: ImageIcon, label: "Image Detection" },
            { key: MODES.VIDEO, icon: Video, label: "Video Detection" },
          ].map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              id={`mode-${key}`}
              onClick={() => switchMode(key)}
              className={`relative flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                mode === key
                  ? "text-white"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {mode === key && (
                <motion.div
                  layoutId="mode-pill"
                  className="absolute inset-0 bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] rounded-xl"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className="relative w-4 h-4" />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* MAIN CONTENT GRID */}
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6 items-start">

        {/* ---- LEFT: UPLOAD PANEL ---- */}
        <motion.div
          className="glass-card p-6 md:p-8 space-y-5"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-[#00E6A8]" />
            Upload {mode === MODES.IMAGE ? "Image" : "Video"}
          </h2>

          {/* Drop zone */}
          <div
            id="drop-zone"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !isAnalyzing && inputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-2xl py-10 px-4 cursor-pointer transition-all duration-300 ${
              isDragging
                ? "border-[#00E6A8] bg-[#00E6A8]/5 scale-[1.01]"
                : isAnalyzing
                ? "border-gray-700 cursor-not-allowed opacity-50"
                : "border-gray-600 hover:border-[#FF3CAC] hover:bg-[#FF3CAC]/5"
            }`}
          >
            {mode === MODES.IMAGE ? (
              <ImageIcon className={`w-12 h-12 ${isDragging ? "text-[#00E6A8]" : "text-gray-500"} transition-colors`} />
            ) : (
              <Video className={`w-12 h-12 ${isDragging ? "text-[#00E6A8]" : "text-gray-500"} transition-colors`} />
            )}
            <div className="text-center">
              <p className="text-sm text-gray-300 font-medium">
                {isDragging ? "Drop it here!" : "Click or drag & drop"}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Supported: {allowedExts.join(", ")}
                {mode === MODES.VIDEO ? " · Max 200 MB" : " · Max 20 MB"}
              </p>
            </div>
            <input
              ref={inputRef}
              id="file-upload"
              type="file"
              accept={allowedExts.join(",")}
              className="hidden"
              onChange={handleInputChange}
              disabled={isAnalyzing}
            />
          </div>

          {/* Preview */}
          <AnimatePresence mode="wait">
            {previewUrl && !isAnalyzing && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="relative rounded-xl overflow-hidden border border-white/10">
                  {mode === MODES.IMAGE ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full object-cover max-h-64"
                    />
                  ) : (
                    <video
                      src={previewUrl}
                      controls
                      className="w-full max-h-64"
                    />
                  )}
                  <div className="absolute top-2 right-2 bg-black/60 text-xs text-gray-300 px-2 py-1 rounded-lg">
                    {file?.name}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error message */}
          <AnimatePresence>
            {isError && error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action buttons */}
          <div className="flex gap-3">
            <motion.button
              id="analyze-btn"
              onClick={handleAnalyze}
              disabled={!file || isAnalyzing}
              whileHover={!isAnalyzing && file ? { scale: 1.03 } : {}}
              whileTap={!isAnalyzing && file ? { scale: 0.97 } : {}}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                !file || isAnalyzing
                  ? "bg-gray-700/50 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] text-white shadow-lg hover:shadow-[#FF3CAC]/30"
              }`}
            >
              {isAnalyzing ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</>
              ) : (
                <><ShieldCheck className="w-4 h-4" /> Analyze {mode === MODES.IMAGE ? "Image" : "Video"}</>
              )}
            </motion.button>

            {(file || isDone || isError) && (
              <motion.button
                id="reset-btn"
                onClick={reset}
                disabled={isAnalyzing}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-3 rounded-xl border border-gray-600 text-gray-400 hover:text-white hover:border-gray-400 transition"
                title="Reset"
              >
                <RefreshCw className="w-4 h-4" />
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* ---- RIGHT: RESULT PANEL ---- */}
        <motion.div
          className="glass-card p-6 md:p-8 min-h-[300px] flex flex-col"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-[#FF3CAC]" />
            Analysis Results
          </h2>

          <AnimatePresence mode="wait">
            {/* IDLE */}
            {!isAnalyzing && !isDone && !isError && (
              <motion.div
                key="idle"
                className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  {mode === MODES.IMAGE
                    ? <ImageIcon className="w-8 h-8 text-gray-600" />
                    : <Video className="w-8 h-8 text-gray-600" />
                  }
                </div>
                <div>
                  <p className="text-gray-500 font-medium">No analysis yet</p>
                  <p className="text-gray-600 text-sm mt-1">
                    Upload a {mode === MODES.IMAGE ? "image" : "video"} and click Analyze
                  </p>
                </div>
              </motion.div>
            )}

            {/* ANALYZING */}
            {isAnalyzing && (
              <motion.div
                key="analyzing"
                className="flex-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AnalyzingPanel mode={mode} uploadPct={uploadPct} />
              </motion.div>
            )}

            {/* DONE */}
            {isDone && result && (
              <motion.div
                key="result"
                className="flex-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {mode === MODES.IMAGE
                  ? <ImageResultPanel result={result} />
                  : <VideoResultPanel result={result} />
                }
              </motion.div>
            )}

            {/* ERROR */}
            {isError && !result && (
              <motion.div
                key="error-panel"
                className="flex-1 flex flex-col items-center justify-center gap-4 py-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
                <div className="text-center">
                  <p className="text-red-400 font-semibold">Analysis Failed</p>
                  <p className="text-gray-500 text-sm mt-1 max-w-xs">{error}</p>
                </div>
                <button
                  onClick={handleAnalyze}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-600 text-gray-300 hover:border-[#00E6A8] hover:text-[#00E6A8] transition text-sm"
                >
                  <RefreshCw className="w-4 h-4" /> Try Again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* INFO CARDS ROW */}
      <motion.div
        className="max-w-6xl mx-auto mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        {[
          {
            icon: Cpu,
            color: "text-[#00E6A8]",
            title: "EfficientNet-B4",
            desc: "State-of-the-art CNN trained on deepfake datasets with 96.4% accuracy.",
          },
          {
            icon: Activity,
            color: "text-[#FF3CAC]",
            title: "Frame Analysis",
            desc: "Videos are analyzed frame-by-frame (every 10th frame) for performance.",
          },
          {
            icon: ShieldCheck,
            color: "text-[#00E6A8]",
            title: "Private & Secure",
            desc: "Files are processed locally and deleted immediately after analysis.",
          },
        ].map(({ icon: Icon, color, title, desc }) => (
          <div key={title} className="glass-card p-5 flex gap-4 items-start">
            <div className={`mt-0.5 ${color}`}><Icon className="w-6 h-6" /></div>
            <div>
              <p className="font-semibold text-white text-sm">{title}</p>
              <p className="text-gray-500 text-xs mt-1 leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Academic footer */}
      <motion.p
        className="text-center text-gray-600 text-xs mt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        Deepfake Detection System — built by Faran Saeed
        <br />Powered by EfficientNet-B4
      </motion.p>
    </div>
  );
};

export default DeepFakeDetector;
