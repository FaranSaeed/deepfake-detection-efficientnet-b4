import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router/dom";
import { createBrowserRouter, createRoutesFromElements, Route } from "react-router";

import Home from "./pages/Home";
import About from "./pages/About";
import Docs from "./pages/Doc";
import Login from "./pages/Login";
import Verify from "./pages/Verify";
import Signup from "./pages/SignUp";
import Layout from "./pages/Layout";
import UserProfile from "./pages/UserProfile";
import DeepFakeDetector from "./pages/DeepFakeDetector";

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />}>
      <Route path="" element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="Docs" element={<Docs />} />
      <Route path="profile" element={<UserProfile />} />
      <Route path="login" element={<Login />} />
      <Route path="Signup" element={<Signup />} />
      <Route path="verify" element={<Verify />} />
      {/* NEW: Deepfake Detector — the real AI detection page */}
      <Route path="detect" element={<DeepFakeDetector />} />
    </Route>
  )
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
