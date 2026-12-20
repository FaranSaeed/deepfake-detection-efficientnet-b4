import React, { useState } from "react";
import { motion } from "framer-motion";
import { Upload, Camera, FileSearch } from "lucide-react";

const Verify = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(URL.createObjectURL(file));
    setLoading(true);

    setTimeout(() => {
      const verdict = Math.random() > 0.5 ? "AI Generated" : "Real";
      const confidence = (80 + Math.random() * 20).toFixed(1);
      setResult({ verdict, confidence });
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="bg-[#0B0F14] text-[#E6EEF3] min-h-screen px-6 md:px-20 py-20">
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-4xl md:text-5xl font-extrabold">
          Live <span className="text-[#FF3CAC]">AI Detection</span> Demo
        </h2>
        <p className="text-gray-400 mt-3">
          Upload an image or video to check if it’s AI-generated or authentic.
        </p>
      </motion.div>

      <motion.div
        className="max-w-3xl mx-auto p-10 border border-white/10 rounded-3xl bg-[#10151B]/60 backdrop-blur-xl shadow-2xl"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        <input
          type="file"
          id="file-upload"
          accept="image/*,video/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <label
          htmlFor="file-upload"
          className="inline-flex flex-col items-center justify-center w-full py-12 border-2 border-dashed border-gray-600 rounded-2xl cursor-pointer hover:border-[#00E6A8] transition"
        >
          <Upload className="w-12 h-12 text-[#00E6A8] mb-3" />
          <span className="text-gray-400 text-sm md:text-base">
            Click to upload or drag & drop
          </span>
        </label>

        {selectedFile && (
          <motion.div
            className="mt-8 text-center space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {loading ? (
              <div className="text-center animate-pulse">
                <div className="w-16 h-16 border-4 border-t-[#FF3CAC] border-gray-700 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Analyzing...</p>
              </div>
            ) : (
              <>
                <img
                  src={selectedFile}
                  alt="Preview"
                  className="rounded-lg object-cover w-full h-52 mx-auto border border-white/10"
                />
                <div>
                  <span
                    className={`px-4 py-1 rounded-full text-sm font-semibold ${
                      result?.verdict === "AI Generated"
                        ? "bg-[#FF3CAC]/20 text-[#FF3CAC]"
                        : "bg-[#00E6A8]/20 text-[#00E6A8]"
                    }`}
                  >
                    {result?.verdict}
                  </span>
                  <p className="text-gray-400 mt-2">
                    Confidence: {result?.confidence}%
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}

        <div className="mt-8 flex justify-center space-x-6">
          <button className="flex items-center px-5 py-2 rounded-xl border border-gray-600 text-gray-300 hover:bg-gray-800 transition">
            <Camera className="w-4 h-4 mr-2" /> Use Camera
          </button>
          <button className="flex items-center px-5 py-2 rounded-xl border border-gray-600 text-gray-300 hover:bg-gray-800 transition">
            <FileSearch className="w-4 h-4 mr-2" /> View Report
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Verify;
