import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { NAV_ITEMS, PROFILE, SOCIAL_LINKS } from "../data/portfolioData";
import MusicPlayer from "./MusicPlayer";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("#home");
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.href.slice(1)),
    ).filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (hit[0]?.target?.id) setActiveId(`#${hit[0].target.id}`);
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.1, 0.3, 0.6] },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-[100] px-5 sm:px-10 flex items-center justify-between transition-all duration-300 ${
          menuOpen
            ? "py-4 bg-transparent border-b border-transparent"
            : scrolled
              ? "py-3.5 bg-[#070708]/88 backdrop-blur-xl border-b border-[#F2EFE9]/10 shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
              : "py-5 bg-transparent border-b border-transparent"
        }`}
      >
        {/* Top-left editorial monogram */}
        <a
          href="#home"
          className="group flex items-center gap-3"
          aria-label={PROFILE.name}
        >
          <span className="font-hero text-2xl sm:text-[1.7rem] tracking-tight text-[#F2EFE9] leading-none">
            MD<span className="text-[#FF4D1C]">.</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#F2EFE9]/80">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D1C] animate-pulse" />
            {PROFILE.availability}
          </span>
        </a>

        {/* Minimal inline quick links on desktop */}
        <nav
          aria-label="Primary quick navigation"
          className="hidden lg:flex items-center gap-7 px-6 py-2 rounded-full border border-[#F2EFE9]/12 bg-[#070708]/60 backdrop-blur-md"
        >
          {NAV_ITEMS.filter((i) =>
            ["#about", "#skills", "#projects", "#contact"].includes(i.href),
          ).map((item) => {
            const active = activeId === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`relative font-mono-tech text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  active ? "text-[#FF4D1C]" : "text-[#F2EFE9]/75 hover:text-[#F2EFE9]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Sound + Index Trigger Cluster */}
        <div className="flex items-center gap-2.5">
          <MusicPlayer />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            data-cursor={menuOpen ? "CLOSE" : "MENU"}
            className="group inline-flex items-center gap-3 px-4 sm:px-5 h-9 sm:h-10 rounded-full border border-[#F2EFE9]/20 bg-[#070708]/75 backdrop-blur-md text-[#F2EFE9] hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors cursor-pointer"
          >
            <span className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em]">
              {menuOpen ? "Close" : "Index"}
            </span>
            <span className="flex flex-col gap-1 w-4">
              <span
                className={`h-[1.5px] w-full bg-current transition-transform duration-300 ${
                  menuOpen ? "rotate-45 translate-y-[2.75px]" : ""
                }`}
              />
              <span
                className={`h-[1.5px] w-full bg-current transition-transform duration-300 ${
                  menuOpen ? "-rotate-45 -translate-y-[2.75px]" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </header>

      {/* Fullscreen Editorial Index Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(100% 0% 0% 0%)" }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[95] bg-[#0B0B0D] text-[#F2EFE9] flex flex-col justify-between px-6 sm:px-14 pt-28 pb-10 overflow-y-auto"
          >
            <div className="pointer-events-none fixed inset-0 bg-grid-architectural opacity-30" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end my-auto max-w-7xl w-full mx-auto">
              <div className="lg:col-span-8 flex flex-col divide-y divide-[#F2EFE9]/10 border-y border-[#F2EFE9]/10">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeId === item.href;
                  const dimmed = hoveredIdx !== null && hoveredIdx !== idx;
                  return (
                    <motion.a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      initial={{ opacity: 0, y: 28 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.14 + idx * 0.04,
                        duration: 0.45,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`group flex items-baseline justify-between py-3 sm:py-3.5 transition-opacity duration-300 ${
                        dimmed ? "opacity-30" : "opacity-100"
                      }`}
                    >
                      <div className="flex items-baseline gap-4 sm:gap-7">
                        <span className="font-mono-tech text-[11px] text-[#FF4D1C]">
                          0{idx + 1}
                        </span>
                        <span
                          className={`text-3xl sm:text-5xl md:text-6xl leading-none transition-transform duration-300 group-hover:translate-x-3 ${
                            isActive
                              ? "font-serif-editorial italic text-[#FF4D1C]"
                              : "font-hero text-[#F2EFE9]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <FiArrowUpRight className="w-6 h-6 text-[#8A8780] group-hover:text-[#FF4D1C] group-hover:rotate-45 transition-all" />
                    </motion.a>
                  );
                })}
              </div>

              <div className="lg:col-span-4 space-y-6 lg:pl-8 pb-2">
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#8A8780] mb-2">
                    Direct Inquiries
                  </p>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="text-base sm:text-lg text-[#F2EFE9] hover:text-[#FF4D1C] transition-colors break-all"
                  >
                    {PROFILE.email}
                  </a>
                </div>
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#8A8780] mb-3">
                    Coordinates
                  </p>
                  <p className="font-mono-tech text-xs text-[#F2EFE9]/80">
                    {PROFILE.location} — 21.2514° N, 81.6296° E
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {SOCIAL_LINKS.map(({ label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-tech text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-full border border-[#F2EFE9]/15 text-[#F2EFE9]/80 hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
