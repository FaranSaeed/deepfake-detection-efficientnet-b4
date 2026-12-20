import { motion } from "framer-motion";
import { User, LogOut, Mail, CalendarDays, ShieldCheck } from "lucide-react";

const UserProfile = () => {
  const user = {
    name: "Waqas Khan",
    email: "waqas@example.com",
    joined: "January 2024",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0F14] via-[#111827] to-[#1E293B] text-white flex items-center justify-center px-6 py-20">
      <motion.div
        className="w-full max-w-lg bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <motion.div
              className="w-24 h-24 rounded-full bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] flex items-center justify-center text-4xl font-bold text-white shadow-lg"
              whileHover={{ scale: 1.05 }}
            >
              {user.name.charAt(0)}
            </motion.div>
            <div className="absolute -bottom-2 right-2 bg-[#00E6A8] p-2 rounded-full">
              <ShieldCheck className="w-4 h-4 text-black" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <p className="text-gray-400">{user.email}</p>
          </div>
        </div>

        {/* User Info */}
        <div className="mt-8 space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition">
            <Mail className="w-5 h-5 text-[#00E6A8]" />
            <p className="text-sm text-gray-300">{user.email}</p>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition">
            <CalendarDays className="w-5 h-5 text-[#00E6A8]" />
            <p className="text-sm text-gray-300">Joined {user.joined}</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex items-center justify-between">
          <motion.button
            className="flex items-center gap-2 bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] px-6 py-2 rounded-lg font-medium text-white hover:shadow-lg transition"
            whileTap={{ scale: 0.95 }}
          >
            <User className="w-4 h-4" />
            Edit Profile
          </motion.button>

          <motion.button
            className="flex items-center gap-2 text-gray-300 hover:text-red-400 transition"
            whileTap={{ scale: 0.9 }}
          >
            <LogOut className="w-5 h-5" />
            Logout
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default UserProfile;
