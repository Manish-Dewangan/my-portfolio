import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowUpRight,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

const AdminLogin = () => {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!loading && admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070708] text-[#F2EFE9] flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden">
      <div className="film-grain" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-grid-architectural opacity-25" />
      <div className="pointer-events-none absolute -top-40 right-0 w-[520px] h-[520px] rounded-full bg-[#FF4D1C]/[0.1] blur-[160px]" />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8780] hover:text-[#FF4D1C] transition-colors"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          Back to Portfolio
        </Link>
        <span className="font-hero text-2xl tracking-tight text-[#F2EFE9]">
          MD<span className="text-[#FF4D1C]">.</span>
        </span>
      </div>

      {/* Centered Editorial Auth Console */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 w-full max-w-lg mx-auto my-auto py-12"
      >
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#FF4D1C] mb-3">
          Private Console — MongoDB CMS
        </p>
        <h1 className="font-hero text-5xl sm:text-7xl leading-[0.86] text-[#F2EFE9] mb-4">
          ADMIN{" "}
          <span className="font-serif-editorial italic font-normal normal-case text-[#FF4D1C]">
            access
          </span>
        </h1>
        <p className="text-sm text-[#8A8780] mb-10">
          Sign in with your administrator credentials to manage published and draft projects.
        </p>

        <form onSubmit={handleSubmit} className="space-y-7 border-t border-[#F2EFE9]/15 pt-8">
          {error && (
            <div className="flex items-start gap-2.5 px-4 py-3 border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm text-rose-300">
              <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8A8780]"
            >
              01 / Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full bg-transparent border-b border-[#F2EFE9]/25 py-3 text-base text-[#F2EFE9] placeholder:text-[#8A8780]/50 focus:outline-none focus:border-[#FF4D1C] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8A8780]"
            >
              02 / Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-transparent border-b border-[#F2EFE9]/25 py-3 pr-10 text-base text-[#F2EFE9] placeholder:text-[#8A8780]/50 focus:outline-none focus:border-[#FF4D1C] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-[#8A8780] hover:text-[#F2EFE9] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <FiEyeOff className="w-4 h-4" />
                ) : (
                  <FiEye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-[#FF4D1C] text-[#070708] font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#F2EFE9] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <span>{submitting ? "Verifying..." : "Enter Console"}</span>
            <FiArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </form>
      </motion.div>

      <div className="relative z-10 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#8A8780] border-t border-[#F2EFE9]/10 pt-5">
        <span>Protected via bcrypt + HttpOnly JWT</span>
        <span>No Public Registration</span>
      </div>
    </div>
  );
};

export default AdminLogin;
