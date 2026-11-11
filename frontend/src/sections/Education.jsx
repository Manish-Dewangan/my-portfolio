import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EDUCATION } from "../data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

const Education = () => {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".edu-row", {
        y: 44,
        opacity: 0,
        stagger: 0.14,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="education"
      className="relative z-10 w-full py-24 md:py-36 border-t border-[#F2EFE9]/12 bg-[#070708]/88 backdrop-blur-sm"
    >
      <div className="max-w-[1600px] mx-auto px-5 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#F2EFE9]/15 pb-8 mb-6">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <span className="font-mono-tech text-xs text-[#FF4D1C]">04</span>
              <span className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#8A8780]">
                Academic Timeline
              </span>
            </div>
            <h2 className="font-hero text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.88] text-[#F2EFE9]">
              EDU
              <span className="font-serif-editorial italic font-normal normal-case text-[#FF4D1C]">
                cation
              </span>
            </h2>
          </div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8780]">
            2021 — 2027 · Raipur, India
          </p>
        </div>

        {/* Full-Width Swiss Architectural Ledger */}
        <div className="divide-y divide-[#F2EFE9]/14 border-b border-[#F2EFE9]/14">
          {EDUCATION.map((edu, idx) => (
            <div
              key={edu.degree}
              className="edu-row group relative grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 py-9 sm:py-12 items-baseline transition-colors hover:bg-[#F2EFE9]/[0.025] px-2 -mx-2"
            >
              {/* Animated left vermilion indicator */}
              <span className="pointer-events-none absolute left-0 top-0 bottom-0 w-[2px] bg-[#FF4D1C] scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-top" />

              {/* Monumental Year */}
              <div className="lg:col-span-3 flex items-baseline gap-4">
                <span className="font-mono-tech text-xs text-[#FF4D1C]">
                  0{idx + 1}
                </span>
                <span className="font-hero text-3xl sm:text-4xl text-[#F2EFE9] group-hover:text-[#FF4D1C] transition-colors">
                  {edu.duration}
                </span>
              </div>

              {/* Degree + Institution */}
              <div className="lg:col-span-6 space-y-2">
                <h3 className="font-serif-editorial italic text-3xl sm:text-4xl text-[#F2EFE9] leading-tight">
                  {edu.degree}
                </h3>
                <p className="text-sm sm:text-base text-[#F2EFE9]/80 font-medium">
                  {edu.institution} —{" "}
                  <span className="text-[#8A8780]">{edu.location}</span>
                </p>
                <p className="text-sm text-[#8A8780] leading-relaxed max-w-xl pt-1">
                  {edu.description}
                </p>
              </div>

              {/* Grade Readout */}
              <div className="lg:col-span-3 lg:text-right flex lg:flex-col items-center lg:items-end justify-between gap-2">
                <span className="font-mono-tech text-sm sm:text-base text-[#F2EFE9] border border-[#F2EFE9]/20 px-4 py-1.5 group-hover:border-[#FF4D1C] group-hover:text-[#FF4D1C] transition-colors">
                  {edu.grade}
                </span>
                {edu.current && (
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#FF4D1C]">
                    ● Currently Pursuing
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Education;
