import React, { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import {
  ACHIEVEMENT_STATS,
  AWARDS,
  CODING_PROFILES,
} from "../data/portfolioData";

const Counter = ({ target, suffix = "" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const duration = 1500;
    let rafId;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * target));
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {val.toLocaleString()}
      {suffix}
    </span>
  );
};

const Achievements = () => {
  return (
    <section
      id="achievements"
      className="relative z-10 w-full py-24 md:py-36 border-t border-[#F2EFE9]/12 bg-[#070708]/88 backdrop-blur-sm"
    >
      <div className="max-w-[1600px] mx-auto px-5 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#F2EFE9]/15 pb-8 mb-14">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <span className="font-mono-tech text-xs text-[#FF4D1C]">06</span>
              <span className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#8A8780]">
                Competitive Programming &amp; Honors
              </span>
            </div>
            <h2 className="font-hero text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.88] text-[#F2EFE9]">
              ACHIEVE
              <span className="font-serif-editorial italic font-normal normal-case text-[#FF4D1C]">
                ments
              </span>
            </h2>
          </div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8780]">
            Consistency Metrics Across 7 Platforms
          </span>
        </div>

        {/* Monumental Brutalist Data Strip (NO rounded boxes!) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#F2EFE9]/16 mb-20">
          {ACHIEVEMENT_STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`py-10 sm:py-14 px-4 sm:px-8 ${
                i % 2 === 1 ? "border-l border-[#F2EFE9]/14" : ""
              } ${i >= 2 ? "border-t lg:border-t-0 lg:border-l border-[#F2EFE9]/14" : ""}`}
            >
              <p className="font-hero text-[clamp(3rem,6.5vw,5.5rem)] leading-[0.86] text-[#F2EFE9]">
                <Counter target={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-4 font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Asymmetric Split: Coding Profiles Index + Awards Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#F2EFE9]/15">
              <span className="font-mono-tech text-xs uppercase tracking-[0.24em] text-[#F2EFE9]">
                Coding Profiles
              </span>
              <span className="font-mono-tech text-[11px] text-[#8A8780]">
                07 Platforms
              </span>
            </div>

            <div className="divide-y divide-[#F2EFE9]/12 border-b border-[#F2EFE9]/12">
              {CODING_PROFILES.map((profile, idx) => {
                const Icon = profile.icon;
                return (
                  <a
                    key={profile.platform}
                    href={profile.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN"
                    className="group flex items-center justify-between gap-4 py-5 transition-colors hover:bg-[#F2EFE9]/[0.025] px-2 -mx-2"
                  >
                    <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                      <span className="font-mono-tech text-[11px] text-[#8A8780] w-5 shrink-0">
                        0{idx + 1}
                      </span>
                      <Icon
                        className="text-xl sm:text-2xl shrink-0 transition-transform group-hover:scale-110"
                        style={{ color: profile.accent }}
                      />
                      <div className="min-w-0">
                        <span className="block font-display font-semibold text-lg sm:text-xl text-[#F2EFE9] group-hover:text-[#FF4D1C] transition-colors truncate">
                          {profile.platform}
                        </span>
                        <span className="block sm:hidden font-mono-tech text-[11px] text-[#8A8780] truncate">
                          {profile.rating}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono-tech text-xs text-[#8A8780] group-hover:text-[#F2EFE9] transition-colors hidden sm:inline">
                        {profile.rating}
                      </span>
                      <FiArrowUpRight className="w-5 h-5 text-[#8A8780] group-hover:text-[#FF4D1C] group-hover:rotate-45 transition-all" />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#F2EFE9]/15">
              <span className="font-mono-tech text-xs uppercase tracking-[0.24em] text-[#F2EFE9]">
                Honors &amp; Wins
              </span>
              <span className="font-mono-tech text-[11px] text-[#8A8780]">
                04 Records
              </span>
            </div>

            <div className="divide-y divide-[#F2EFE9]/12 border-b border-[#F2EFE9]/12">
              {AWARDS.map((award) => (
                <div key={award.title} className="py-6 space-y-2">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em]">
                    <span className="text-[#FF4D1C]">{award.tag}</span>
                    <span className="text-[#8A8780]">{award.date}</span>
                  </div>
                  <h3 className="font-serif-editorial italic text-2xl sm:text-[1.75rem] text-[#F2EFE9] leading-snug">
                    {award.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#8A8780]">
                    {award.organizer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Achievements;
