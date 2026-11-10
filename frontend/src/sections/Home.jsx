import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { FiArrowDown, FiArrowUpRight, FiDownload } from "react-icons/fi";
import { PROFILE, SOCIAL_LINKS } from "../data/portfolioData";
import { useResumeUrl } from "../hooks/useResumeUrl";
import MagneticButton from "../components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
  const sectionRef = useRef(null);
  const topNameRef = useRef(null);
  const bottomNameRef = useRef(null);
  const metaRef = useRef(null);

  const roles = PROFILE.roles;
  const { resumeUrl, isLocal } = useResumeUrl();
  const [roleIndex, setRoleIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = roles[roleIndex];
    let timeout;
    if (!deleting && subIndex < current.length) {
      timeout = setTimeout(() => setSubIndex((v) => v + 1), 65);
    } else if (!deleting && subIndex === current.length) {
      timeout = setTimeout(() => setDeleting(true), 1700);
    } else if (deleting && subIndex > 0) {
      timeout = setTimeout(() => setSubIndex((v) => v - 1), 35);
    } else if (deleting && subIndex === 0) {
      timeout = setTimeout(() => {
        setDeleting(false);
        setRoleIndex((p) => (p + 1) % roles.length);
      }, 140);
    }
    return () => clearTimeout(timeout);
  }, [subIndex, roleIndex, deleting, roles]);

  // Split-kinetic scroll choreography: MANISH glides left, DEWANGAN glides right, exposing the 3D liquid-chrome sculpture!
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(topNameRef.current, {
        xPercent: -24,
        opacity: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      gsap.to(bottomNameRef.current, {
        xPercent: 24,
        opacity: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      gsap.to(metaRef.current, {
        y: -50,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "70% top",
          scrub: 0.5,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-24 sm:pt-28 pb-8 px-5 sm:px-10"
    >
      {/* Hairline corner architectural markers */}
      <div className="pointer-events-none absolute inset-x-5 sm:inset-x-10 top-20 h-[1px] bg-[#F2EFE9]/10" />

      {/* Upper Poster Row: Oversized MANISH + Italic role */}
      <div className="relative z-10 max-w-[1600px] w-full mx-auto pt-4 sm:pt-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="flex flex-wrap items-center justify-between gap-4 mb-2 sm:mb-4"
        >
          <p className="font-mono-tech text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#F2EFE9]/75 flex items-center gap-2.5">
            <span className="w-6 h-[1px] bg-[#FF4D1C]" />
            <span>{roles[roleIndex].substring(0, subIndex)}</span>
            <span className="inline-block w-[2px] h-3.5 bg-[#FF4D1C] animate-pulse" />
          </p>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8780]">
            Vol. 01 — {PROFILE.location}
          </p>
        </motion.div>

        <div ref={topNameRef} className="overflow-visible will-change-transform">
          <motion.h1
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="font-hero text-[clamp(4.6rem,17.5vw,16.5rem)] leading-[0.84] tracking-[-0.02em] text-[#F2EFE9] select-none drop-shadow-[0_10px_30px_rgba(7,7,8,0.65)]"
          >
            MANISH
          </motion.h1>
        </div>
      </div>

      {/* Center breathing space where the LIVE custom GLSL liquid-chrome sculpture floats */}
      <div className="relative z-10 my-auto py-8 sm:py-12 max-w-[1600px] w-full mx-auto flex justify-end">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.45 }}
          className="max-w-xs sm:max-w-sm text-right text-sm sm:text-base text-[#F2EFE9]/82 leading-relaxed font-normal"
        >
          {PROFILE.tagline}
        </motion.p>
      </div>

      {/* Lower Poster Row: DEWANGAN + Hairline Action Bar */}
      <div className="relative z-10 max-w-[1600px] w-full mx-auto space-y-6">
        <div
          ref={bottomNameRef}
          className="flex justify-end overflow-visible will-change-transform pb-6 sm:pb-8"
        >
          <motion.p
            aria-hidden="true"
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-editorial italic font-normal text-[clamp(4rem,13.5vw,12.5rem)] leading-[1.08] tracking-[-0.03em] text-[#F2EFE9] select-none drop-shadow-[0_10px_30px_rgba(7,7,8,0.65)]"
          >
            Dewangan<span className="text-[#FF4D1C] not-italic">.</span>
          </motion.p>
        </div>

        {/* Bottom Architectural Action & Social Strip */}
        <motion.div
          ref={metaRef}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="pt-5 border-t border-[#F2EFE9]/15 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton
              as="a"
              href="#projects"
              data-cursor="OPEN"
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#FF4D1C] text-[#070708] font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#F2EFE9] transition-colors"
            >
              <span>View My Projects</span>
              <FiArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MagneticButton>

            <MagneticButton
              as="a"
              href={resumeUrl}
              {...(isLocal
                ? { download: "Manish_Dewangan_Resume.pdf" }
                : { target: "_blank", rel: "noopener noreferrer" })}
              data-cursor="GET"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#F2EFE9]/25 bg-[#070708]/55 backdrop-blur-md text-[#F2EFE9] font-mono-tech text-[11px] uppercase tracking-[0.18em] hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors"
            >
              <FiDownload className="w-3.5 h-3.5" />
              <span>Download Resume</span>
            </MagneticButton>

            <MagneticButton
              as="a"
              href="#contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-transparent text-[#F2EFE9]/80 font-mono-tech text-[11px] uppercase tracking-[0.18em] hover:border-[#F2EFE9]/25 hover:text-[#F2EFE9] transition-colors"
            >
              <span>Contact Me</span>
            </MagneticButton>
          </div>

          {/* Socials + Scroll indicator */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-5">
            <div className="flex items-center gap-4">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#8A8780] hover:text-[#FF4D1C] transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>

            <a
              href="#about"
              aria-label="Scroll to About section"
              className="hidden sm:inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#F2EFE9]/70 hover:text-[#FF4D1C] transition-colors pl-4 border-l border-[#F2EFE9]/15"
            >
              <span>Scroll</span>
              <FiArrowDown className="w-3.5 h-3.5 text-[#FF4D1C] animate-bounce" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Home;
