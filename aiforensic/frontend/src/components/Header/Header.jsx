import { useState } from "react";
import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";
import { ShieldCheck, User, LogOut, Scan } from "lucide-react";

const Header = () => {
  // Simulate login state — replace with real auth logic
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const centerLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Detect", path: "/detect" },
    { name: "Docs", path: "/Docs" },
  ];

  const authLinks = [
    { name: "Login", path: "/login" },
    { name: "SignUp", path: "/Signup" },
  ];

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-[#0B0F14]/70 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <motion.div
          className="flex items-center space-x-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ShieldCheck className="text-[#00E6A8] w-7 h-7" />
          <NavLink to="/" className="text-xl font-bold text-white tracking-wide">
            <span className="text-[#FF3CAC]">Ai</span>Forensic
          </NavLink>
        </motion.div>

        {/* Desktop nav */}
        <motion.nav
          className="hidden md:flex items-center space-x-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {centerLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                `relative text-sm font-medium transition-all ${
                  isActive
                    ? "text-[#00E6A8]"
                    : "text-gray-300 hover:text-[#FF3CAC]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.name === "Detect" && (
                    <Scan className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />
                  )}
                  {link.name}
                  {isActive && (
                    <motion.span
                      layoutId="underline"
                      className="absolute -bottom-1 left-0 w-full h-[2px] bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </motion.nav>

        {/* Desktop auth */}
        <motion.div
          className="hidden md:flex items-center space-x-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {!isLoggedIn ? (
            authLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `relative text-sm font-semibold transition-all ${
                    isActive
                      ? "text-[#00E6A8]"
                      : "text-gray-300 hover:text-[#FF3CAC]"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))
          ) : (
            <div className="flex items-center space-x-4">
              <NavLink
                to="/profile"
                className="flex items-center space-x-2 text-[#00E6A8] hover:text-[#FF3CAC] transition"
              >
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">Profile</span>
              </NavLink>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-[#FF3CAC] hover:opacity-80 transition"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          )}
        </motion.div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-gray-300 hover:text-[#00E6A8] transition"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
            strokeWidth={1.8} stroke="currentColor" className="w-7 h-7">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="md:hidden bg-[#0B0F14]/95 border-t border-white/10 px-6 py-4 flex flex-col gap-4"
        >
          {centerLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `text-sm font-medium transition-all ${
                  isActive ? "text-[#00E6A8]" : "text-gray-300"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </motion.div>
      )}
    </header>
  );
};

export default Header;
