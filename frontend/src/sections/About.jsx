import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowUpRight, FiDownload } from "react-icons/fi";
import Profile from "../assets/ManishProfile.png";
import { ABOUT_SOCIALS, PROFILE } from "../data/portfolioData";
import { useResumeUrl } from "../hooks/useResumeUrl";
import MagneticButton from "../components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO = [
  { text: "A", italic: false },
  { text: "Computer", italic: false },
  { text: "Science", italic: false },
  { text: "student", italic: true, accent: true },
  { text: "building", italic: false },
  { text: "real-world", italic: true },
  { text: "full-stack", italic: false },
  { text: "applications,", italic: false },
  { text: "smart", italic: true, accent: true },
  { text: "systems,", italic: false },
  { text: "and", italic: false },
  { text: "user-focused", italic: true },
  { text: "dashboards", italic: false },
  { text: "—", italic: false },
  { text: "sharpening", italic: false },
  { text: "problem-solving", italic: true, accent: true },
  { text: "daily.", italic: false },
];

const About = () => {
  const sectionRef = useRef(null);
  const manifestoRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitImgRef = useRef(null);
  const { resumeUrl } = useResumeUrl();

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Word-by-word scroll illumination manifesto
      const words = manifestoRef.current?.querySelectorAll(".manifesto-word");
      if (words?.length) {
        gsap.fromTo(
          words,
          { opacity: 0.16, y: 12 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: {
              trigger: manifestoRef.current,
              start: "top 80%",
              end: "bottom 42%",
              scrub: 0.6,
            },
          },
        );
      }

      // Portrait curtain clip reveal + parallax depth
      if (portraitWrapRef.current && portraitImgRef.current) {
        gsap.fromTo(
          portraitWrapRef.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.1,
            ease: "power4.out",
            scrollTrigger: {
              trigger: portraitWrapRef.current,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          },
        );
        gsap.fromTo(
          portraitImgRef.current,
          { scale: 1.18, y: -24 },
          {
            scale: 1.0,
            y: 24,
            ease: "none",
            scrollTrigger: {
              trigger: portraitWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          },
        );
      }

      // Spec ledger hairline reveals
      gsap.from(".spec-row", {
        x: -30,
        opacity: 0,
        stagger: 0.1,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".spec-ledger",
          start: "top 84%",
          toggleActions: "play none none reverse",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative z-10 w-full pb-24 md:pb-36 overflow-hidden bg-[#070708]/78 backdrop-blur-[2px]"
    >
      {/* Kinetic Vermilion Marquee Seam tearing between Hero and About */}
      <div className="relative w-full bg-[#FF4D1C] text-[#070708] py-3.5 sm:py-4 overflow-hidden -rotate-1 scale-[1.03] mb-24 sm:mb-32 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        <div className="animate-marquee-left items-center gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-8 shrink-0">
              <span className="font-hero text-2xl sm:text-4xl tracking-wide">
                MERN STACK DEVELOPER
              </span>
              <span className="font-serif-editorial italic text-2xl sm:text-4xl">
                Android App Developer
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#070708]" />
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-5 sm:px-10">
        {/* Eyebrow Rule */}
        <div className="flex items-center justify-between border-b border-[#F2EFE9]/15 pb-4 mb-14 sm:mb-20">
          <div className="flex items-center gap-4">
            <span className="font-mono-tech text-xs text-[#FF4D1C]">01</span>
            <span className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#F2EFE9]">
              Profile / Manifesto
            </span>
          </div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8A8780] hidden sm:inline">
            Raipur, Chhattisgarh — India
          </span>
        </div>

        {/* Monumental Scroll-Scrubbed Word-by-Word Manifesto */}
        <div ref={manifestoRef} className="max-w-6xl mb-20 sm:mb-28">
          <h2 className="text-[clamp(2rem,5.2vw,4.75rem)] leading-[1.08] tracking-[-0.025em] font-display font-medium text-[#F2EFE9]">
            {MANIFESTO.map((w, i) => (
              <span
                key={i}
                className={`manifesto-word inline-block mr-[0.26em] ${
                  w.italic ? "font-serif-editorial italic font-normal text-[1.12em]" : ""
                } ${w.accent ? "text-[#FF4D1C]" : ""}`}
              >
                {w.text}
              </span>
            ))}
          </h2>
        </div>

        {/* Asymmetric Editorial Composition: Floating Monolith Portrait + Swiss Spec Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Portrait Monolith */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="relative">
              <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8A8780] mb-3">
                <span>FIG. 01 — PORTRAIT</span>
                <span>21.2514° N</span>
              </div>
              <div
                ref={portraitWrapRef}
                data-cursor="MANISH"
                className="relative aspect-[4/5] w-full max-w-md overflow-hidden bg-[#111114] border border-[#F2EFE9]/15"
              >
                <img
                  ref={portraitImgRef}
                  src={Profile}
                  alt={PROFILE.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-top grayscale contrast-110 hover:grayscale-0 transition-[filter] duration-700 will-change-transform"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070708]/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F2EFE9]">
                    {PROFILE.name}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF4D1C]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D1C] animate-pulse" />
                    Available
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Bio + Swiss Spec Ledger */}
          <div className="lg:col-span-7 space-y-12 lg:pt-8">
            <div className="space-y-5 text-base sm:text-lg text-[#F2EFE9]/82 leading-relaxed max-w-2xl">
              {PROFILE.bioParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* Swiss Architectural Spec Ledger (NO rounded boxes!) */}
            <div className="spec-ledger border-t border-[#F2EFE9]/18">
              {PROFILE.quickFacts.map((fact, idx) => (
                <div
                  key={fact.label}
                  className="spec-row group flex items-baseline justify-between gap-4 py-5 border-b border-[#F2EFE9]/14 hover:border-[#FF4D1C]/60 transition-colors"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono-tech text-[11px] text-[#FF4D1C]">
                      0{idx + 1}
                    </span>
                    <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#8A8780] group-hover:text-[#F2EFE9] transition-colors">
                      {fact.label}
                    </span>
                  </div>
                  <span className="font-serif-editorial italic text-2xl sm:text-3xl text-[#F2EFE9] text-right">
                    {fact.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Actions & Social Row */}
            <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
              <div className="flex flex-wrap items-center gap-3.5">
                <MagneticButton
                  as="a"
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="PDF"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#F2EFE9] text-[#070708] font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#FF4D1C] transition-colors"
                >
                  <FiDownload className="w-3.5 h-3.5" />
                  <span>Open Resume</span>
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href="#achievements"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#F2EFE9]/25 text-[#F2EFE9] font-mono-tech text-[11px] uppercase tracking-[0.18em] hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors"
                >
                  <span>Achievements</span>
                  <FiArrowUpRight className="w-3.5 h-3.5" />
                </MagneticButton>
              </div>

              <div className="flex items-center gap-3">
                {ABOUT_SOCIALS.map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    aria-label={label}
                    className="w-10 h-10 rounded-full border border-[#F2EFE9]/15 flex items-center justify-center text-[#F2EFE9]/80 hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
