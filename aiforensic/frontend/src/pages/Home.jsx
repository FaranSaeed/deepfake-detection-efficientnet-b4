import { motion } from "framer-motion";
import { PlayCircle, Scan } from "lucide-react";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="bg-[#0B0F14] text-[#E6EEF3] min-h-screen flex flex-col justify-center items-center px-6 md:px-20 overflow-hidden">
      <motion.div
        className="max-w-3xl text-center space-y-6"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="flex justify-center">
          <span className="px-3 py-1 text-xs font-semibold bg-[#00E6A8]/15 text-[#00E6A8] rounded-full border border-[#00E6A8]/30 uppercase tracking-widest">
            EfficientNet-B4 · 96.4% Accuracy
          </span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
          Detect <span className="text-[#FF3CAC]">AI</span> — Trust the{" "}
          <span className="text-[#00E6A8]">Truth</span>
        </h1>

        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
          Instantly analyze images or videos to verify authenticity with
          cutting-edge forensic AI. Be certain of what's real.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-6">
          <Link
            to="/detect"
            id="cta-detect"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] text-white font-semibold hover:scale-105 transition-transform shadow-lg shadow-[#FF3CAC]/30"
          >
            <Scan className="w-5 h-5" />
            Try Live Detection
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl border border-gray-600 text-gray-300 hover:bg-gray-800 transition"
          >
            <PlayCircle className="w-5 h-5" />
            Learn More
          </Link>
        </div>

        {/* Stats row */}
        <motion.div
          className="flex flex-wrap justify-center gap-8 pt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {[
            { label: "Model Accuracy", value: "96.4%" },
            { label: "Architecture", value: "EfficientNet-B4" },
            { label: "Detection Types", value: "Image + Video" },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] bg-clip-text text-transparent">
                {value}
              </p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Background ambient glow */}
      <motion.div
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_30%_20%,#FF3CAC22,transparent_70%),radial-gradient(circle_at_70%_80%,#00E6A822,transparent_70%)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
      />
    </div>
  );
};

export default Home;
