import { motion } from "framer-motion";
import { FileText, Code2, Network, BookOpen, Server } from "lucide-react";
import { NavLink } from "react-router-dom";

const Docs = () => {
  return (
    <div className="min-h-screen bg-[#0B0F14] text-white pt-28 pb-20 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            <span className="text-[#FF3CAC]">Ai</span>
            <span className="text-[#00E6A8]">Forensic</span> Docs
          </h1>
          <p className="text-gray-300 max-w-3xl mx-auto text-lg leading-relaxed">
            Learn how to integrate AiForensic into your workflow.  
            Whether you’re a developer or researcher, this documentation will help you analyze and verify AI-generated images seamlessly.
          </p>
        </motion.div>

        {/* Section Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {/* API Overview */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-lg"
          >
            <div className="flex justify-center mb-4">
              <Network className="w-10 h-10 text-[#00E6A8]" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-[#00E6A8] text-center">
              API Overview
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed text-center">
              AiForensic’s API provides endpoints to upload an image and get
              analysis results including confidence levels and authenticity
              scores.
            </p>
          </motion.div>

          {/* Authentication */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-lg"
          >
            <div className="flex justify-center mb-4">
              <Server className="w-10 h-10 text-[#FF3CAC]" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-[#FF3CAC] text-center">
              Authentication
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed text-center">
              Each API request requires an authentication token.  
              Generate one from your AiForensic account dashboard after login.
            </p>
          </motion.div>

          {/* Request Format */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-lg"
          >
            <div className="flex justify-center mb-4">
              <FileText className="w-10 h-10 text-[#00E6A8]" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-[#00E6A8] text-center">
              Request Format
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed text-center">
              POST your image to the `/api/analyze` endpoint.  
              Accepted formats: <span className="text-[#FF3CAC]">.jpg, .png, .jpeg</span>.
            </p>
          </motion.div>

          {/* Example Request */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-lg col-span-1 md:col-span-2"
          >
            <div className="flex justify-center mb-4">
              <Code2 className="w-10 h-10 text-[#FF3CAC]" />
            </div>
            <h3 className="text-xl font-semibold mb-4 text-center text-[#FF3CAC]">
              Example API Request
            </h3>
            <pre className="bg-black/50 text-gray-300 text-left text-sm p-4 rounded-xl overflow-x-auto">
{`POST /api/analyze HTTP/1.1
Host: aiforensic.app
Authorization: Bearer YOUR_API_KEY
Content-Type: multipart/form-data

{
  "file": "image.jpg"
}`}
            </pre>
            <p className="text-gray-400 text-sm mt-3 text-center">
              The response includes prediction confidence and authenticity
              score.
            </p>
          </motion.div>

          {/* Example Response */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-lg col-span-1 md:col-span-2"
          >
            <div className="flex justify-center mb-4">
              <BookOpen className="w-10 h-10 text-[#00E6A8]" />
            </div>
            <h3 className="text-xl font-semibold mb-4 text-center text-[#00E6A8]">
              Example API Response
            </h3>
            <pre className="bg-black/50 text-gray-300 text-left text-sm p-4 rounded-xl overflow-x-auto">
{`{
  "status": "success",
  "image": "image.jpg",
  "authenticity_score": 92.4,
  "ai_generated": false,
  "confidence": {
    "real": 0.924,
    "ai": 0.076
  }
}`}
            </pre>
          </motion.div>
        </div>

        {/* Footer CTA */}
        <motion.div
          className="text-center mt-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <NavLink
            to="/verify"
            className="inline-block px-8 py-3 text-lg font-semibold text-white bg-gradient-to-r from-[#FF3CAC] to-[#00E6A8] rounded-full shadow-lg hover:shadow-[#00E6A8]/40 transition-transform hover:scale-105"
          >
            Test Your Image
          </NavLink>
        </motion.div>
      </div>
    </div>
  );
};

export default Docs;
