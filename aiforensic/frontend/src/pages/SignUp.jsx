import React, { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, User, Mail, Lock } from "lucide-react";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Signup:", form);
    // Add your Firebase or backend signup logic here
  };

  return (
    <div className="bg-[#0B0F14] text-[#E6EEF3] min-h-screen flex items-center justify-center px-6 py-[70px]">
      <div className="absolute inset-0 bg-gradient-to-br from-[#FF3CAC]/10 via-transparent to-[#00E6A8]/10 blur-3xl"></div>

      <motion.div
        className="relative z-10 w-full max-w-md bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <h1 className="text-3xl font-bold mb-2 text-center">
          Create Your <span className="text-[#FF3CAC]">Ai Forensic</span> Account
        </h1>
        <p className="text-gray-400 text-center mb-8">
          Detect AI — Trust the Truth
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div className="relative">
            <User className="absolute top-3 left-4 text-gray-500 w-5 h-5" />
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Full Name"
              required
              className="w-full bg-transparent border border-gray-600 rounded-xl py-3 pl-12 pr-4 text-sm placeholder-gray-400 focus:border-[#00E6A8] outline-none"
            />
          </div>

          {/* Email */}
          <div className="relative">
            <Mail className="absolute top-3 left-4 text-gray-500 w-5 h-5" />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email Address"
              required
              className="w-full bg-transparent border border-gray-600 rounded-xl py-3 pl-12 pr-4 text-sm placeholder-gray-400 focus:border-[#00E6A8] outline-none"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock className="absolute top-3 left-4 text-gray-500 w-5 h-5" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="w-full bg-transparent border border-gray-600 rounded-xl py-3 pl-12 pr-12 text-sm placeholder-gray-400 focus:border-[#FF3CAC] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-3 right-4 text-gray-500 hover:text-gray-300"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px #FF3CAC" }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] rounded-xl text-white font-semibold tracking-wide transition-all"
          >
            Sign Up
          </motion.button>
        </form>

        <div className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-[#00E6A8] hover:underline transition"
          >
            Log In
          </a>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          By signing up, you agree to our{" "}
          <a href="#" className="text-[#FF3CAC] hover:underline">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="text-[#FF3CAC] hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
