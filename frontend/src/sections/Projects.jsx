import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { FaExternalLinkAlt, FaGithub, FaStar } from "react-icons/fa";
import {
  FiArrowUpRight,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import { publicApi } from "../services/api";

gsap.registerPlugin(ScrollTrigger);

// Distinct editorial atmosphere per project slide
const SLIDE_THEMES = [
  { bg: "radial-gradient(circle at 72% 48%, rgba(255,77,28,0.18), transparent 58%)", accent: "#FF4D1C" },
  { bg: "radial-gradient(circle at 28% 50%, rgba(129,140,248,0.2), transparent 58%)", accent: "#A5B4FC" },
  { bg: "radial-gradient(circle at 70% 45%, rgba(217,119,6,0.2), transparent 58%)", accent: "#F59E0B" },
  { bg: "radial-gradient(circle at 32% 52%, rgba(242,239,233,0.12), transparent 58%)", accent: "#F2EFE9" },
];

const ProjectDetailModal = ({ project, onClose }) => {
  const gallery = useMemo(() => {
    const items = [
      ...(project.thumbnail ? [project.thumbnail] : []),
      ...(Array.isArray(project.screenshots) ? project.screenshots : []),
    ];
    return [...new Set(items.filter(Boolean))];
  }, [project]);

  const [slide, setSlide] = useState(0);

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
        initial={{ opacity: 0, y: 36, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.96 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#0D0D10] border border-[#F2EFE9]/15"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2EFE9]/12">
          <div className="flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.22em]">
            <span className="text-[#FF4D1C]">Case Study</span>
            <span className="text-[#8A8780]">/ {project.category}</span>
            {project.featured && (
              <span className="inline-flex items-center gap-1 text-amber-400">
                <FaStar className="w-2.5 h-2.5" /> Featured
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project monograph"
            className="w-9 h-9 rounded-full border border-[#F2EFE9]/20 flex items-center justify-center text-[#F2EFE9] hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors cursor-pointer"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {gallery.length > 0 && (
          <div className="relative aspect-[16/9] bg-[#070708] overflow-hidden border-b border-[#F2EFE9]/12">
            <img
              src={gallery[slide]}
              alt={`${project.title} screenshot ${slide + 1}`}
              className="w-full h-full object-cover"
            />
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSlide((s) => (s - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="Previous screenshot"
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#070708]/80 border border-[#F2EFE9]/25 text-[#F2EFE9] flex items-center justify-center hover:border-[#FF4D1C] cursor-pointer"
                >
                  <FiChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlide((s) => (s + 1) % gallery.length)}
                  aria-label="Next screenshot"
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#070708]/80 border border-[#F2EFE9]/25 text-[#F2EFE9] flex items-center justify-center hover:border-[#FF4D1C] cursor-pointer"
                >
                  <FiChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        )}

        <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <h3 className="font-hero text-4xl sm:text-6xl leading-[0.9] text-[#F2EFE9]">
              {project.title}
            </h3>
            <p className="text-base sm:text-lg text-[#F2EFE9]/82 leading-relaxed whitespace-pre-line">
              {project.fullDescription || project.shortDescription}
            </p>
          </div>
          <div className="lg:col-span-4 space-y-6 lg:border-l lg:border-[#F2EFE9]/12 lg:pl-8">
            {project.technologies?.length > 0 && (
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8A8780] mb-3">
                  Stack
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-tech text-[11px] px-2.5 py-1 border border-[#F2EFE9]/15 text-[#F2EFE9]/85"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2">
              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#FF4D1C] text-[#070708] font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#F2EFE9] transition-colors"
                >
                  <FaExternalLinkAlt className="w-3 h-3" />
                  Visit Live Site
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-5 border border-[#F2EFE9]/25 text-[#F2EFE9] font-mono-tech text-xs uppercase tracking-[0.18em] hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors"
                >
                  <FaGithub className="w-4 h-4" />
                  Source Code
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
};

const ExhibitionSlide = ({ project, index, total, onInspect, fullScreen }) => {
  const theme = SLIDE_THEMES[index % SLIDE_THEMES.length];
  const num = String(index + 1).padStart(2, "0");
  const totalStr = String(total).padStart(2, "0");
  const reverse = index % 2 === 1;

  return (
    <article
      className={`exhibition-slide relative shrink-0 overflow-hidden flex items-center ${
        fullScreen
          ? "w-screen h-screen px-8 xl:px-20 pt-24 pb-20"
          : "w-full py-16 sm:py-24 px-5 sm:px-10 border-b border-[#F2EFE9]/12"
      }`}
    >
      {/* Distinct per-project atmospheric field */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.bg }}
      />

      {/* Monumental Outlined Background Numeral */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute font-hero text-stroke-bone select-none leading-none z-0 ${
          fullScreen
            ? "text-[clamp(14rem,34vw,32rem)] -bottom-10 right-8 opacity-65"
            : "text-[clamp(9rem,26vw,16rem)] -top-4 right-4 opacity-50"
        }`}
      >
        {num}
      </span>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Image Frame */}
        <div
          className={`lg:col-span-7 ${
            reverse ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <button
            type="button"
            onClick={() => onInspect(project)}
            data-cursor="VIEW"
            aria-label={`Inspect ${project.title} case study`}
            className="slide-artwork group relative block w-full aspect-[2/1] overflow-hidden bg-[#09090b] border border-[#F2EFE9]/15 p-1.5 sm:p-2 cursor-pointer text-left will-change-transform"
          >
            {project.thumbnail ? (
              <img
                src={project.thumbnail}
                alt={`${project.title} preview`}
                loading="lazy"
                className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-hero text-4xl text-[#F2EFE9]/20">
                {project.title}
              </div>
            )}
          </button>
        </div>

        {/* Editorial Typography Column */}
        <div
          className={`lg:col-span-5 space-y-6 ${
            reverse ? "lg:order-1 lg:pr-6" : "lg:order-2 lg:pl-6"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.22em]">
            <span style={{ color: theme.accent }}>
              {num} / {totalStr}
            </span>
            <span className="w-6 h-[1px] bg-[#F2EFE9]/20" />
            <span className="text-[#8A8780]">{project.category}</span>
            {project.featured && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 border text-[10px]"
                style={{ borderColor: theme.accent, color: theme.accent }}
              >
                <FaStar className="w-2.5 h-2.5" />
                Featured
              </span>
            )}
          </div>

          <h3 className="font-hero text-[clamp(3rem,6.5vw,5.8rem)] leading-[0.86] text-[#F2EFE9] tracking-[-0.015em]">
            {project.title}
          </h3>

          <p className="text-base sm:text-lg text-[#F2EFE9]/78 leading-relaxed max-w-md">
            {project.shortDescription}
          </p>

          {/* Hairline Tech List */}
          {project.technologies?.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-4 border-t border-[#F2EFE9]/15 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8A8780]">
              {project.technologies.map((tech, tIdx) => (
                <React.Fragment key={tech}>
                  <span className="text-[#F2EFE9]/85">{tech}</span>
                  {tIdx < project.technologies.length - 1 && (
                    <span style={{ color: theme.accent }}>/</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Action Links */}
          <div className="flex flex-wrap items-center gap-4 pt-3">
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full text-[#070708] font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors"
                style={{ backgroundColor: theme.accent }}
              >
                <span>Live Site</span>
                <FiArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#F2EFE9]/25 text-[#F2EFE9] font-mono-tech text-[11px] uppercase tracking-[0.18em] hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors"
              >
                <FaGithub className="w-3.5 h-3.5" />
                <span>Source</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => onInspect(project)}
              className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#8A8780] hover:text-[#F2EFE9] underline underline-offset-4 cursor-pointer"
            >
              Case Study
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : false,
  );

  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);

  const reloadProjects = () => {
    setLoading(true);
    setError("");
    publicApi
      .getProjects()
      .then((data) => {
        setProjects(Array.isArray(data.projects) ? data.projects : []);
      })
      .catch((err) => {
        setError(
          err.message ||
            "Unable to load projects from MongoDB API. Make sure the backend is running.",
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    publicApi
      .getProjects()
      .then((data) => {
        if (!active) return;
        setProjects(Array.isArray(data.projects) ? data.projects : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.message ||
            "Unable to load projects from MongoDB API. Make sure the backend is running.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize);
    return () => {
      active = false;
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const categories = useMemo(() => {
    const uniq = [...new Set(projects.map((p) => p.category).filter(Boolean))];
    return ["all", ...uniq];
  }, [projects]);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? projects
        : projects.filter((p) => p.category === filter),
    [projects, filter],
  );

  const useHorizontal =
    isDesktop && !loading && !error && filtered.length >= 2;

  useLayoutEffect(() => {
    if (loading || error || filtered.length === 0) return;

    const ctx = gsap.context(() => {
      if (useHorizontal && pinRef.current && trackRef.current) {
        const slides = trackRef.current.querySelectorAll(".exhibition-slide");
        const total = slides.length;

        const tl = gsap.to(trackRef.current, {
          x: () => -(total - 1) * window.innerWidth,
          ease: "none",
          scrollTrigger: {
            trigger: pinRef.current,
            start: "top top",
            end: () => `+=${(total - 1) * window.innerWidth}`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${self.progress})`;
              }
              const idx = Math.min(
                total - 1,
                Math.max(0, Math.round(self.progress * (total - 1))),
              );
              setActiveSlide((prev) => (prev === idx ? prev : idx));
            },
          },
        });

        // Subtle cinematic scale/tilt parallax per slide artwork as you pan across
        slides.forEach((slide, i) => {
          if (i === 0) return;
          const art = slide.querySelector(".slide-artwork");
          if (art) {
            gsap.fromTo(
              art,
              { scale: 0.88, rotateY: 10, transformPerspective: 1200 },
              {
                scale: 1,
                rotateY: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: slide,
                  containerAnimation: tl,
                  start: "left 95%",
                  end: "left 20%",
                  scrub: true,
                },
              },
            );
          }
        });
      }
    }, pinRef);

    const t = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => {
      clearTimeout(t);
      ctx.revert();
    };
  }, [useHorizontal, filtered, loading, error]);

  return (
    <section
      id="projects"
      className="relative z-10 w-full border-t border-[#F2EFE9]/12 bg-[#070708]/95"
    >
      {/* Exhibition Intro Header */}
      <div className="max-w-[1600px] mx-auto px-5 sm:px-10 pt-24 sm:pt-32 pb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-4 mb-3">
            <span className="font-mono-tech text-xs text-[#FF4D1C]">03</span>
            <span className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#8A8780]">
              Selected Works — Live MongoDB Archive
            </span>
          </div>
          <h2 className="font-hero text-[clamp(3rem,8vw,7rem)] leading-[0.85] text-[#F2EFE9]">
            WORK{" "}
            <span className="font-serif-editorial italic font-normal normal-case text-[#FF4D1C]">
              exhibition
            </span>
          </h2>
        </div>

        {/* Category Filter Strip */}
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setFilter(cat);
                    setActiveSlide(0);
                  }}
                  className={`px-4 py-2 rounded-full font-mono-tech text-[11px] uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#F2EFE9] border-[#F2EFE9] text-[#070708] font-semibold"
                      : "border-[#F2EFE9]/18 text-[#F2EFE9]/75 hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                  }`}
                >
                  {cat === "all" ? "All" : cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Loading / Error / Empty */}
      {loading && (
        <div className="max-w-[1600px] mx-auto px-5 sm:px-10 py-24 flex items-center gap-4 font-mono-tech text-xs uppercase tracking-[0.22em] text-[#8A8780]">
          <span className="w-5 h-5 rounded-full border-2 border-[#F2EFE9]/15 border-t-[#FF4D1C] animate-spin" />
          Loading MongoDB Exhibition...
        </div>
      )}

      {!loading && error && (
        <div className="max-w-xl mx-auto px-5 py-20 text-center space-y-4">
          <p className="font-display text-xl text-[#F2EFE9]">
            Unable to reach project database
          </p>
          <p className="text-sm text-[#8A8780]">{error}</p>
          <button
            type="button"
            onClick={reloadProjects}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF4D1C] text-[#070708] font-mono-tech text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            <FiRefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-center py-24 font-mono-tech text-xs uppercase tracking-[0.2em] text-[#8A8780]">
          No published projects yet.
        </p>
      )}

      {/* Full-Screen Pinned Horizontal Exhibition (Desktop) */}
      {!loading && !error && useHorizontal && (
        <div ref={pinRef} className="relative h-screen w-full overflow-hidden">
          <div
            ref={trackRef}
            className="flex h-full will-change-transform"
            style={{ width: `${filtered.length * 100}vw` }}
          >
            {filtered.map((project, idx) => (
              <ExhibitionSlide
                key={project._id || project.slug}
                project={project}
                index={idx}
                total={filtered.length}
                onInspect={setSelectedProject}
                fullScreen
              />
            ))}
          </div>

          {/* Bottom Chapter Progress Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-8 xl:px-20 pb-7 flex items-center justify-between gap-6">
            <div className="flex items-center gap-4 font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#8A8780]">
              <span className="text-[#FF4D1C] font-semibold">
                {String(activeSlide + 1).padStart(2, "0")}
              </span>
              <span>/</span>
              <span>{String(filtered.length).padStart(2, "0")}</span>
              <span className="hidden xl:inline text-[#F2EFE9]/75 pl-2">
                {filtered[activeSlide]?.title}
              </span>
            </div>

            <div className="flex-1 max-w-md h-[1px] bg-[#F2EFE9]/15 overflow-hidden">
              <div
                ref={progressRef}
                className="h-full w-full origin-left scale-x-0 bg-[#FF4D1C]"
              />
            </div>

            <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#8A8780]">
              Scroll to traverse →
            </span>
          </div>
        </div>
      )}

      {/* Mobile/Tablet Vertical Editorial Spreads */}
      {!loading && !error && !useHorizontal && filtered.length > 0 && (
        <div className="border-t border-[#F2EFE9]/12">
          {filtered.map((project, idx) => (
            <ExhibitionSlide
              key={project._id || project.slug}
              project={project}
              index={idx}
              total={filtered.length}
              onInspect={setSelectedProject}
              fullScreen={false}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
