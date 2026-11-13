import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowUp } from "react-icons/fi";
import { NAV_ITEMS, PROFILE } from "../data/portfolioData";
import MagneticButton from "../components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
  const footerRef = useRef(null);
  const wordRef = useRef(null);
  const [istTime, setIstTime] = useState("");

  useEffect(() => {
    const update = () => {
      try {
        const str = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setIstTime(`${str} IST`);
      } catch {
        setIstTime("IST");
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordRef.current,
        { y: 90, opacity: 0.12 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 92%",
            end: "bottom bottom",
            scrub: 0.7,
          },
        },
      );
    }, footerRef);
    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative z-10 bg-[#070708] border-t border-[#F2EFE9]/15 overflow-hidden"
    >
      <div className="max-w-[1600px] mx-auto px-5 sm:px-10 pt-14 pb-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-12 border-b border-[#F2EFE9]/12">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8A8780] hover:text-[#FF4D1C] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-6">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#F2EFE9]/75 tabular-nums">
              {PROFILE.location} — {istTime}
            </span>
            <MagneticButton
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll to top"
              data-cursor="TOP"
              className="w-11 h-11 rounded-full bg-[#FF4D1C] text-[#070708] flex items-center justify-center hover:bg-[#F2EFE9] transition-colors cursor-pointer shrink-0"
            >
              <FiArrowUp className="w-4 h-4" />
            </MagneticButton>
          </div>
        </div>

        <div ref={wordRef} className="py-12 sm:py-16 text-center will-change-transform">
          <p className="font-hero text-[clamp(2.8rem,11vw,10.5rem)] leading-[0.82] tracking-[-0.02em] text-[#F2EFE9] select-none">
            {PROFILE.firstName}{" "}
            <span className="font-serif-editorial italic font-normal normal-case text-[#FF4D1C]">
              {PROFILE.lastName}
            </span>
          </p>
          <p className="mt-6 font-serif-editorial italic text-xl sm:text-2xl text-[#8A8780]">
            "{PROFILE.quote}"
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-[#F2EFE9]/10 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8A8780]">
          <p>© {new Date().getFullYear()} {PROFILE.name}</p>
          <p>React · Three.js GLSL · GSAP · MongoDB</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
