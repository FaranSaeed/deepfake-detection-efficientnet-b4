import React, { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Login:", form);
    // Add your Firebase / backend login logic here
  };

  return (
    <div className="bg-[#0B0F14] text-[#E6EEF3] min-h-screen flex items-center justify-center px-6">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#FF3CAC]/10 via-transparent to-[#00E6A8]/10 blur-3xl"></div>

      <motion.div
        className="relative z-10 w-full max-w-md bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-10"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <h1 className="text-3xl font-bold mb-2 text-center">
          Welcome Back to <span className="text-[#FF3CAC]">Ai Forensic</span>
        </h1>
        <p className="text-gray-400 text-center mb-8">
          Log in to continue your AI detection journey
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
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

          {/* Remember Me + Forgot Password */}
          <div className="flex items-center justify-between text-sm text-gray-400">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                className="accent-[#00E6A8] rounded-sm"
              />
              <span>Remember me</span>
            </label>
            <a href="#" className="text-[#FF3CAC] hover:underline">
              Forgot password?
            </a>
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px #FF3CAC" }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] rounded-xl text-white font-semibold tracking-wide transition-all"
          >
            Log In
          </motion.button>
        </form>

        <div className="text-center text-sm text-gray-400 mt-6">
          Don’t have an account?{" "}
          <a
            href="/signup"
            className="text-[#00E6A8] hover:underline transition"
          >
            Sign Up
          </a>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
