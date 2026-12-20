import { motion } from "framer-motion";
import { Github, Twitter, Linkedin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="relative z-10 bg-[#0B0F14] text-[#E6EEF3] backdrop-blur-xl border-t  text-sm">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#FF3CAC]/10 via-transparent to-[#00E6A8]/10 blur-3xl animate-pulse"></div>

      {/* Main Footer */}
      <div className="relative max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-8 items-center">
        {/* Brand Section */}
        <motion.div
          className="flex flex-col items-start space-y-3"
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-2xl font-bold text-white tracking-wide">
            <span className="bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] bg-clip-text text-transparent">
              Ai
            </span>
            Forensic
          </h2>
          <p className="text-gray-400 text-xs max-w-sm">
            Empowering trust in the digital age — verify authenticity and detect
            AI-generated content with precision.
          </p>
        </motion.div>

        {/* Quick Links */}
        <motion.div
          className="flex justify-center space-x-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {["About", "Privacy", "Terms", "Contact"].map((item, i) => (
            <a
              key={i}
              href={`/${item.toLowerCase()}`}
              className="relative text-gray-400 font-medium transition group"
            >
              <span className="group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#FF3CAC] group-hover:to-[#00E6A8] transition">
                {item}
              </span>
              <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] rounded-full transition-all duration-300 group-hover:w-full"></span>
            </a>
          ))}
        </motion.div>

        {/* Social Icons */}
        <motion.div
          className="flex justify-end space-x-6"
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <a
            href="https://github.com/Waqas-Khan-CodeCanvas"
            target="_blank"
            rel="noopener noreferrer"
            className="group transition"
          >
            <Github className="w-5 h-5 text-gray-400 group-hover:text-white transition-all group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_#FF3CAC]" />
          </a>
          <a
            href="https://twitter.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="group transition"
          >
            <Twitter className="w-5 h-5 text-gray-400 group-hover:text-white transition-all group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_#00E6A8]" />
          </a>
          <a
            href="https://linkedin.com/in/waqas-khan-py"
            target="_blank"
            rel="noopener noreferrer"
            className="group transition"
          >
            <Linkedin className="w-5 h-5 text-gray-400 group-hover:text-white transition-all group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_#00E6A8]" />
          </a>
        </motion.div>
      </div>

      {/* Divider Line */}
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#FF3CAC]/20 to-transparent"></div>
      </div>

      {/* Copyright */}
      <div className="text-center text-gray-500 text-xs py-6">
        © {new Date().getFullYear()}{" "}
        <span className="bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] bg-clip-text text-transparent font-semibold">
          Ai Forensic
        </span>
        . All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
