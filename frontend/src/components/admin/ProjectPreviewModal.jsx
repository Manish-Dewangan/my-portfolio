import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaExternalLinkAlt, FaGithub, FaStar } from "react-icons/fa";
import { FiX } from "react-icons/fi";

const ProjectPreviewModal = ({ project, onClose }) => {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[270] bg-[#04060a]/88 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl glass-panel border border-white/15 shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#22f2c8]">
                  Live Portfolio Preview
                </span>
                <span
                  className={`font-mono-tech text-[10px] uppercase px-2 py-0.5 rounded-full border ${
                    project.status === "published"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : "bg-slate-500/15 text-slate-300 border-white/15"
                  }`}
                >
                  {project.status || "draft"}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="w-8 h-8 rounded-full bg-white/[0.06] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="rounded-3xl overflow-hidden border border-white/10 bg-[#080d18]">
                <div className="relative aspect-[16/10] bg-[#060912]">
                  {project.thumbnail ? (
                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600 font-display text-xl">
                      No thumbnail uploaded
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-mono-tech uppercase">
                        <FaStar className="w-2.5 h-2.5" />
                        Featured
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-full bg-[#04060a]/80 border border-[#22f2c8]/40 text-[#22f2c8] text-[10px] font-mono-tech uppercase">
                      {project.category || "fullstack"}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <h3 className="font-display text-2xl font-bold text-white">
                    {project.title || "Untitled Project"}
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {project.shortDescription || "No short description yet."}
                  </p>
                  {project.fullDescription && (
                    <p className="text-slate-400 text-sm leading-relaxed pt-3 border-t border-white/[0.08] whitespace-pre-line">
                      {project.fullDescription}
                    </p>
                  )}

                  {project.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono-tech text-[11px] px-2.5 py-1 rounded-full bg-white/[0.05] text-slate-200 border border-white/10"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.05] border border-white/10"
                      >
                        <FaGithub className="w-4 h-4" />
                        Code
                      </a>
                    )}
                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-[#04060a] bg-gradient-to-r from-[#22f2c8] to-[#38bdf8]"
                      >
                        <FaExternalLinkAlt className="w-3 h-3" />
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectPreviewModal;
