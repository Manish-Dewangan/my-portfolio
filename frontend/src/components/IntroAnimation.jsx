import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROFILE } from "../data/portfolioData";

const IntroAnimation = ({ onFinish }) => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!visible) {
      onFinish?.();
      return;
    }

    const start = performance.now();
    const duration = 1250;
    let rafId;
    let closeTimer;

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 2.6);
      setCount(Math.round(eased * 100));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        closeTimer = setTimeout(() => setVisible(false), 200);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [visible, onFinish]);

  return (
    <AnimatePresence onExitComplete={onFinish}>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: 0.9 } }}
          className="fixed inset-0 z-[9999] overflow-hidden pointer-events-auto"
        >
          {/* Top Shutter */}
          <motion.div
            initial={{ y: 0 }}
            exit={{
              y: "-100%",
              transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
            }}
            className="absolute inset-x-0 top-0 h-1/2 bg-[#070708] border-b border-[#F2EFE9]/10 flex items-end justify-between px-6 sm:px-12 pb-6"
          >
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#8A8780]">
              {PROFILE.name} — Portfolio Monograph
            </span>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#FF4D1C]">
              Loading WebGL
            </span>
          </motion.div>

          {/* Bottom Shutter */}
          <motion.div
            initial={{ y: 0 }}
            exit={{
              y: "100%",
              transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
            }}
            className="absolute inset-x-0 bottom-0 h-1/2 bg-[#070708] flex flex-col justify-between px-6 sm:px-12 pt-6 pb-8"
          >
            <div className="w-full h-[1px] bg-[#F2EFE9]/12 relative overflow-hidden">
              <div
                className="h-full bg-[#FF4D1C] transition-none"
                style={{ width: `${count}%` }}
              />
            </div>

            <div className="flex items-end justify-between">
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#8A8780] hover:text-[#F2EFE9] transition-colors cursor-pointer"
              >
                Skip →
              </button>

              <span className="font-hero text-[clamp(4.5rem,18vw,14rem)] leading-[0.82] text-[#F2EFE9] tabular-nums select-none">
                {String(count).padStart(2, "0")}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroAnimation;
