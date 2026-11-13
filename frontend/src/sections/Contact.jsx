import React, { useState } from "react";
import emailjs from "@emailjs/browser";
import { AnimatePresence, motion } from "framer-motion";
import { FiAlertCircle, FiCheck, FiCopy, FiSend } from "react-icons/fi";
import { PROFILE, SOCIAL_LINKS } from "../data/portfolioData";
import MagneticButton from "../components/ui/MagneticButton";

const Contact = () => {
  const SERVICE_ID = import.meta.env.VITE_SERVICE_ID;
  const TEMPLATE_ID = import.meta.env.VITE_TEMPLATE_ID;
  const PUBLIC_KEY = import.meta.env.VITE_PUBLIC_KEY;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    service: "",
    budget: "",
    idea: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "budget" && value && !/^\d+$/.test(value)) return;
    setFormData((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = "Required";
    if (!formData.email.trim()) next.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      next.email = "Invalid email";
    if (!formData.service) next.service = "Select a service";
    if (formData.service && formData.service !== "Other" && !formData.budget.trim())
      next.budget = "Required";
    if (!formData.idea.trim()) next.idea = "Describe your idea";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus("sending");
    try {
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          ...formData,
          from_name: formData.name,
          reply_to: formData.email,
        },
        PUBLIC_KEY,
      );
      setStatus("success");
      setFormData({ name: "", email: "", service: "", budget: "", idea: "" });
      setTimeout(() => setStatus(""), 5000);
    } catch (err) {
      console.error("EmailJS Error:", err);
      setStatus("error");
      setTimeout(() => setStatus(""), 5000);
    }
  };

  return (
    <section
      id="contact"
      className="relative z-10 w-full py-24 md:py-36 border-t border-[#F2EFE9]/12 overflow-hidden bg-[#070708]/72 backdrop-blur-[2px]"
    >
      <div className="max-w-[1600px] mx-auto px-5 sm:px-10">
        {/* Eyebrow */}
        <div className="flex items-center justify-between border-b border-[#F2EFE9]/15 pb-4 mb-12 sm:mb-16">
          <div className="flex items-center gap-4">
            <span className="font-mono-tech text-xs text-[#FF4D1C]">07</span>
            <span className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#F2EFE9]">
              Direct Contact
            </span>
          </div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8A8780] hidden sm:inline">
            Response: {PROFILE.responseTime}
          </span>
        </div>

        {/* Monumental Display Headline floating over the transformed GLSL sculpture */}
        <div className="mb-16 sm:mb-20">
          <h2 className="font-hero text-[clamp(3.6rem,11vw,9.5rem)] leading-[0.84] text-[#F2EFE9] drop-shadow-[0_8px_24px_rgba(7,7,8,0.65)]">
            START A{" "}
            <span className="font-serif-editorial italic font-normal normal-case text-[#FF4D1C]">
              project
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left: Direct Channels */}
          <div className="lg:col-span-5 space-y-10">
            <p className="text-base sm:text-lg text-[#F2EFE9]/82 leading-relaxed max-w-md">
              Have an idea, product, or opportunity in mind? Drop a note directly
              or copy the email below — I respond {PROFILE.responseTime.toLowerCase()}.
            </p>

            {/* Copyable Email Monolith */}
            <div className="border-y border-[#F2EFE9]/18 py-6 space-y-3">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#8A8780]">
                Electronic Mail
              </p>
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor={copied ? "DONE" : "COPY"}
                className="group w-full flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="font-serif-editorial italic text-[1.18rem] sm:text-2xl lg:text-3xl text-[#F2EFE9] group-hover:text-[#FF4D1C] transition-colors break-all">
                  {PROFILE.email}
                </span>
                <span className="w-10 h-10 rounded-full border border-[#F2EFE9]/20 flex items-center justify-center text-[#F2EFE9] group-hover:border-[#FF4D1C] group-hover:text-[#FF4D1C] shrink-0">
                  {copied ? <FiCheck className="w-4 h-4" /> : <FiCopy className="w-4 h-4" />}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6 font-mono-tech text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#8A8780] mb-1">
                  Based In
                </p>
                <p className="text-[#F2EFE9]">{PROFILE.location}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#8A8780] mb-1">
                  Status
                </p>
                <p className="text-[#FF4D1C]">{PROFILE.availability}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech text-[11px] uppercase tracking-[0.18em] px-4 py-2 rounded-full border border-[#F2EFE9]/15 text-[#F2EFE9]/80 hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* Right: Borderless Bottom-Hairline Architectural Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 space-y-7 bg-[#070708]/65 backdrop-blur-md border border-[#F2EFE9]/12 p-7 sm:p-10"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
              <LineField id="contact-name" label="01 / Your Name" error={errors.name}>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full bg-transparent border-b border-[#F2EFE9]/25 py-3 text-base text-[#F2EFE9] placeholder:text-[#8A8780]/60 focus:outline-none focus:border-[#FF4D1C] transition-colors"
                />
              </LineField>

              <LineField id="contact-email" label="02 / Email Address" error={errors.email}>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className="w-full bg-transparent border-b border-[#F2EFE9]/25 py-3 text-base text-[#F2EFE9] placeholder:text-[#8A8780]/60 focus:outline-none focus:border-[#FF4D1C] transition-colors"
                />
              </LineField>
            </div>

            <LineField id="contact-service" label="03 / Service Needed" error={errors.service}>
              <select
                id="contact-service"
                name="service"
                value={formData.service}
                onChange={handleChange}
                className="w-full bg-transparent border-b border-[#F2EFE9]/25 py-3 text-base text-[#F2EFE9] focus:outline-none focus:border-[#FF4D1C] transition-colors"
              >
                <option value="" disabled className="bg-[#0B0B0D] text-[#8A8780]">
                  Select a service
                </option>
                <option value="Web Development" className="bg-[#0B0B0D]">
                  Web Development
                </option>
                <option value="App Development" className="bg-[#0B0B0D]">
                  App Development
                </option>
                <option value="Other" className="bg-[#0B0B0D]">
                  Other
                </option>
              </select>
            </LineField>

            <AnimatePresence>
              {formData.service && formData.service !== "Other" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <LineField id="contact-budget" label="04 / Budget (₹)" error={errors.budget}>
                    <input
                      id="contact-budget"
                      type="text"
                      name="budget"
                      inputMode="numeric"
                      value={formData.budget}
                      onChange={handleChange}
                      placeholder="e.g. 15000"
                      className="w-full bg-transparent border-b border-[#F2EFE9]/25 py-3 text-base text-[#F2EFE9] placeholder:text-[#8A8780]/60 focus:outline-none focus:border-[#FF4D1C] transition-colors"
                    />
                  </LineField>
                </motion.div>
              )}
            </AnimatePresence>

            <LineField
              id="contact-idea"
              label={
                formData.service && formData.service !== "Other"
                  ? "05 / Project Brief"
                  : "04 / Project Brief"
              }
              error={errors.idea}
            >
              <textarea
                id="contact-idea"
                name="idea"
                rows={4}
                value={formData.idea}
                onChange={handleChange}
                placeholder="Tell me about what we're building..."
                className="w-full bg-transparent border-b border-[#F2EFE9]/25 py-3 text-base text-[#F2EFE9] placeholder:text-[#8A8780]/60 focus:outline-none focus:border-[#FF4D1C] transition-colors resize-none"
              />
            </LineField>

            <AnimatePresence>
              {status && status !== "sending" && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className={`flex items-center gap-2.5 px-4 py-3 border text-sm ${
                    status === "success"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {status === "success" ? (
                    <>
                      <FiCheck className="w-4 h-4 shrink-0" />
                      Message dispatched successfully.
                    </>
                  ) : (
                    <>
                      <FiAlertCircle className="w-4 h-4 shrink-0" />
                      Failed to send. Please try again.
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pt-2">
              <MagneticButton
                type="submit"
                disabled={status === "sending"}
                data-cursor="SEND"
                className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#FF4D1C] text-[#070708] font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#F2EFE9] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {status === "sending" ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-[#070708]/30 border-t-[#070708] animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <FiSend className="w-4 h-4" />
                    Dispatch Message
                  </>
                )}
              </MagneticButton>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

const LineField = ({ id, label, error, children }) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.22em]">
      <label htmlFor={id} className="text-[#8A8780]">
        {label}
      </label>
      {error && <span className="text-rose-400">{error}</span>}
    </div>
    {children}
  </div>
);

export default Contact;
