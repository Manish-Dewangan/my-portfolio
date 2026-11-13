import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import { CERTIFICATES } from "../data/portfolioData";

const CertificateModal = ({ cert, onClose }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[260] bg-[#070708]/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0D0D10] border border-[#F2EFE9]/15"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close certificate"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#070708]/85 border border-[#F2EFE9]/25 text-[#F2EFE9] flex items-center justify-center hover:border-[#FF4D1C] hover:text-[#FF4D1C] cursor-pointer"
        >
          <FiX className="w-5 h-5" />
        </button>
        <div className="bg-[#F2EFE9] p-3 sm:p-5">
          <img
            src={cert.image}
            alt={cert.title}
            className="w-full h-auto max-h-[68vh] object-contain mx-auto"
          />
        </div>
        <div className="p-6 flex items-baseline justify-between gap-4">
          <div>
            <h3 className="font-serif-editorial italic text-2xl sm:text-3xl text-[#F2EFE9]">
              {cert.title}
            </h3>
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#FF4D1C] mt-1">
              {cert.issuer}
            </p>
          </div>
          <span className="font-mono-tech text-xs text-[#8A8780]">{cert.date}</span>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
};

const Certificates = () => {
  const [hovered, setHovered] = useState(null);
  const [activeCert, setActiveCert] = useState(null);
  const previewRef = useRef(null);

  // Zero-rerender floating cursor-tracking preview image (classic Awwwards interaction!)
  const handleMouseMove = (e) => {
    if (!previewRef.current) return;
    const x = e.clientX;
    const y = e.clientY;
    previewRef.current.style.transform = `translate3d(${x + 28}px, ${y - 110}px, 0) rotate(${
      hovered ? (hovered.id % 2 === 0 ? 3 : -3) : 0
    }deg)`;
  };

  return (
    <section
      id="certificate"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHovered(null)}
      className="relative z-10 w-full py-24 md:py-36 border-t border-[#F2EFE9]/12 bg-[#070708]/92 overflow-hidden"
    >
      {/* Floating Cursor-Following Certificate Preview (desktop) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`hidden lg:block pointer-events-none fixed top-0 left-0 z-[80] w-80 aspect-[16/11] overflow-hidden border border-[#F2EFE9]/25 bg-[#F2EFE9] shadow-[0_30px_80px_rgba(0,0,0,0.85)] p-2 transition-opacity duration-300 will-change-transform ${
          hovered ? "opacity-100" : "opacity-0"
        }`}
      >
        {hovered && (
          <img
            src={hovered.image}
            alt=""
            className="w-full h-full object-contain"
          />
        )}
      </div>

      <div className="max-w-[1600px] mx-auto px-5 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#F2EFE9]/15 pb-8 mb-6">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <span className="font-mono-tech text-xs text-[#FF4D1C]">05</span>
              <span className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#8A8780]">
                Verified Credentials
              </span>
            </div>
            <h2 className="font-hero text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.88] text-[#F2EFE9]">
              CERTIFI
              <span className="font-serif-editorial italic font-normal normal-case text-[#FF4D1C]">
                cates
              </span>
            </h2>
          </div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8780]">
            <span className="hidden lg:inline">Hover row to preview · </span>
            <span className="lg:hidden">Tap row to expand</span>
            <span className="hidden lg:inline">Click to expand</span>
          </span>
        </div>

        {/* Kinetic Index Rows */}
        <div className="divide-y divide-[#F2EFE9]/14 border-b border-[#F2EFE9]/14">
          {CERTIFICATES.map((cert, idx) => {
            const dimmed = hovered && hovered.id !== cert.id;
            return (
              <button
                key={cert.id}
                type="button"
                onMouseEnter={() => setHovered(cert)}
                onFocus={() => setHovered(cert)}
                onClick={() => setActiveCert(cert)}
                data-cursor="VIEW"
                className={`group w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-6 sm:py-8 transition-opacity duration-300 cursor-pointer ${
                  dimmed ? "opacity-35" : "opacity-100"
                }`}
              >
                <div className="flex items-baseline gap-5 sm:gap-8">
                  <span className="font-mono-tech text-xs text-[#FF4D1C] shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-serif-editorial italic text-2xl sm:text-4xl lg:text-[2.6rem] text-[#F2EFE9] group-hover:text-[#FF4D1C] group-hover:translate-x-2 transition-all duration-300 leading-tight">
                    {cert.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 pl-9 sm:pl-0 shrink-0">
                  <span className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#8A8780] group-hover:text-[#F2EFE9] transition-colors">
                    {cert.issuer}
                  </span>
                  <span className="font-mono-tech text-xs text-[#8A8780]">
                    {cert.date}
                  </span>
                  <FiArrowUpRight className="w-5 h-5 text-[#8A8780] group-hover:text-[#FF4D1C] group-hover:rotate-45 transition-all" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {activeCert && (
          <CertificateModal cert={activeCert} onClose={() => setActiveCert(null)} />
        )}
      </AnimatePresence>
    </section>
  );
};

export default Certificates;
