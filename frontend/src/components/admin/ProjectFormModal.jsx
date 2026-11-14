import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiEye, FiPlus, FiTrash2, FiUpload, FiX } from "react-icons/fi";
import { adminApi } from "../../services/api";

const EMPTY_FORM = {
  title: "",
  slug: "",
  shortDescription: "",
  fullDescription: "",
  technologies: [],
  thumbnail: "",
  screenshots: [],
  githubUrl: "",
  liveDemoUrl: "",
  category: "fullstack",
  featured: false,
  status: "published",
  displayOrder: 0,
};

const ProjectFormModal = ({
  open,
  initialProject,
  onClose,
  onSaved,
  onPreview,
}) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [techInput, setTechInput] = useState("");
  const [screenshotInput, setScreenshotInput] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initialProject) {
      setForm({
        title: initialProject.title || "",
        slug: initialProject.slug || "",
        shortDescription: initialProject.shortDescription || "",
        fullDescription: initialProject.fullDescription || "",
        technologies: Array.isArray(initialProject.technologies)
          ? initialProject.technologies
          : [],
        thumbnail: initialProject.thumbnail || "",
        screenshots: Array.isArray(initialProject.screenshots)
          ? initialProject.screenshots
          : [],
        githubUrl: initialProject.githubUrl || "",
        liveDemoUrl: initialProject.liveDemoUrl || "",
        category: initialProject.category || "fullstack",
        featured: Boolean(initialProject.featured),
        status: initialProject.status || "draft",
        displayOrder: Number(initialProject.displayOrder) || 0,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setTechInput("");
    setScreenshotInput("");
    setErrors({});
    setServerError("");
  }, [open, initialProject]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const addTech = () => {
    const clean = techInput.trim();
    if (!clean) return;
    const parts = clean
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setForm((prev) => ({
      ...prev,
      technologies: [...new Set([...prev.technologies, ...parts])],
    }));
    setTechInput("");
  };

  const removeTech = (tech) => {
    setForm((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== tech),
    }));
  };

  const addScreenshotUrl = () => {
    const url = screenshotInput.trim();
    if (!url) return;
    setForm((prev) => ({
      ...prev,
      screenshots: [...new Set([...prev.screenshots, url])],
    }));
    setScreenshotInput("");
  };

  const removeScreenshot = (url) => {
    setForm((prev) => ({
      ...prev,
      screenshots: prev.screenshots.filter((s) => s !== url),
    }));
  };

  const handleUploadThumbnail = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    setServerError("");
    try {
      const res = await adminApi.uploadImage(file);
      setField("thumbnail", res.url);
    } catch (err) {
      setServerError(err.message || "Thumbnail upload failed.");
    } finally {
      setUploadingThumb(false);
      e.target.value = "";
    }
  };

  const handleUploadScreenshot = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingShot(true);
    setServerError("");
    try {
      const res = await adminApi.uploadImage(file);
      setForm((prev) => ({
        ...prev,
        screenshots: [...new Set([...prev.screenshots, res.url])],
      }));
    } catch (err) {
      setServerError(err.message || "Screenshot upload failed.");
    } finally {
      setUploadingShot(false);
      e.target.value = "";
    }
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = "Title is required";
    if (!form.shortDescription.trim())
      next.shortDescription = "Short description is required";
    if (form.displayOrder < 0 || Number.isNaN(Number(form.displayOrder)))
      next.displayOrder = "Must be 0 or higher";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setServerError("");

    const payload = {
      ...form,
      displayOrder: Number(form.displayOrder) || 0,
    };

    try {
      if (initialProject?._id) {
        const res = await adminApi.updateProject(initialProject._id, payload);
        onSaved(res.project, "updated");
      } else {
        const res = await adminApi.createProject(payload);
        onSaved(res.project, "created");
      }
      onClose();
    } catch (err) {
      setServerError(err.message || "Could not save project.");
      if (err.errors) setErrors((prev) => ({ ...prev, ...err.errors }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={saving ? undefined : onClose}
          className="fixed inset-0 z-[240] bg-[#04060a]/88 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl glass-panel border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#22f2c8]">
                  {initialProject ? "Edit Project" : "New Project"}
                </p>
                <h2 className="font-display text-xl font-bold text-white">
                  {initialProject ? initialProject.title : "Add Portfolio Project"}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPreview?.(form)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-medium text-slate-200 hover:border-[#22f2c8]/50 hover:text-[#22f2c8] transition-colors cursor-pointer"
                >
                  <FiEye className="w-3.5 h-3.5" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  aria-label="Close form modal"
                  className="w-9 h-9 rounded-full bg-white/[0.06] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >
              {serverError && (
                <div className="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300">
                  {serverError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Title *" error={errors.title}>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setField("title", e.target.value)}
                    placeholder="e.g. MeetMovies"
                    className={inputCls(errors.title)}
                  />
                </Field>

                <Field label="Slug (auto-generated if empty)" error={errors.slug}>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setField("slug", e.target.value)}
                    placeholder="e.g. meetmovies"
                    className={inputCls(errors.slug)}
                  />
                </Field>
              </div>

              <Field label="Short Description *" error={errors.shortDescription}>
                <textarea
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) => setField("shortDescription", e.target.value)}
                  placeholder="Concise summary displayed on portfolio cards..."
                  className={`${inputCls(errors.shortDescription)} resize-none`}
                />
              </Field>

              <Field label="Full Description" error={errors.fullDescription}>
                <textarea
                  rows={4}
                  value={form.fullDescription}
                  onChange={(e) => setField("fullDescription", e.target.value)}
                  placeholder="Detailed overview shown in the project detail modal..."
                  className={`${inputCls(errors.fullDescription)} resize-none`}
                />
              </Field>

              {/* Category, Status, Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Category">
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setField("category", e.target.value)}
                    placeholder="fullstack"
                    className={inputCls()}
                  />
                </Field>

                <Field label="Status" error={errors.status}>
                  <select
                    value={form.status}
                    onChange={(e) => setField("status", e.target.value)}
                    className={inputCls(errors.status)}
                  >
                    <option value="published" className="bg-[#070b14]">
                      Published
                    </option>
                    <option value="draft" className="bg-[#070b14]">
                      Draft
                    </option>
                  </select>
                </Field>

                <Field label="Display Order" error={errors.displayOrder}>
                  <input
                    type="number"
                    min="0"
                    value={form.displayOrder}
                    onChange={(e) => setField("displayOrder", e.target.value)}
                    className={inputCls(errors.displayOrder)}
                  />
                </Field>
              </div>

              {/* Featured Toggle */}
              <label className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/10 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Featured Project
                  </p>
                  <p className="text-xs text-slate-400">
                    Highlights this project with a Featured badge on the portfolio.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setField("featured", e.target.checked)}
                  className="w-5 h-5 accent-[#22f2c8] cursor-pointer"
                />
              </label>

              {/* Technologies */}
              <Field label="Technologies">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTech();
                      }
                    }}
                    placeholder="Add tech (e.g. React, Node.js) and press Enter"
                    className={inputCls()}
                  />
                  <button
                    type="button"
                    onClick={addTech}
                    className="px-4 rounded-xl bg-white/[0.07] border border-white/10 text-white hover:border-[#22f2c8]/50 cursor-pointer shrink-0"
                  >
                    <FiPlus className="w-4 h-4" />
                  </button>
                </div>
                {form.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {form.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 font-mono-tech text-xs px-3 py-1 rounded-full bg-[#22f2c8]/12 border border-[#22f2c8]/30 text-[#22f2c8]"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() => removeTech(tech)}
                          className="hover:text-white cursor-pointer"
                          aria-label={`Remove ${tech}`}
                        >
                          <FiX className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </Field>

              {/* Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="GitHub URL" error={errors.githubUrl}>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setField("githubUrl", e.target.value)}
                    placeholder="https://github.com/..."
                    className={inputCls(errors.githubUrl)}
                  />
                </Field>
                <Field label="Live Demo URL" error={errors.liveDemoUrl}>
                  <input
                    type="url"
                    value={form.liveDemoUrl}
                    onChange={(e) => setField("liveDemoUrl", e.target.value)}
                    placeholder="https://..."
                    className={inputCls(errors.liveDemoUrl)}
                  />
                </Field>
              </div>

              {/* Thumbnail Upload + URL */}
              <Field label="Thumbnail Image" error={errors.thumbnail}>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={form.thumbnail}
                    onChange={(e) => setField("thumbnail", e.target.value)}
                    placeholder="/project_img/... or https://..."
                    className={inputCls(errors.thumbnail)}
                  />
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-medium text-white hover:border-[#22f2c8]/50 cursor-pointer shrink-0">
                    <FiUpload className="w-3.5 h-3.5 text-[#22f2c8]" />
                    <span>{uploadingThumb ? "Uploading..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleUploadThumbnail}
                      disabled={uploadingThumb}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.thumbnail && (
                  <div className="mt-2.5 h-32 w-full sm:w-56 rounded-xl overflow-hidden border border-white/10 bg-[#060912]">
                    <img
                      src={form.thumbnail}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </Field>

              {/* Screenshots Gallery */}
              <Field label="Additional Screenshots" error={errors.screenshots}>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={screenshotInput}
                    onChange={(e) => setScreenshotInput(e.target.value)}
                    placeholder="Paste screenshot URL or path"
                    className={inputCls()}
                  />
                  <button
                    type="button"
                    onClick={addScreenshotUrl}
                    className="px-4 py-3 rounded-xl bg-white/[0.07] border border-white/10 text-xs font-medium text-white hover:border-[#22f2c8]/50 cursor-pointer shrink-0"
                  >
                    Add URL
                  </button>
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-medium text-white hover:border-[#22f2c8]/50 cursor-pointer shrink-0">
                    <FiUpload className="w-3.5 h-3.5 text-[#22f2c8]" />
                    <span>{uploadingShot ? "Uploading..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleUploadScreenshot}
                      disabled={uploadingShot}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.screenshots.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                    {form.screenshots.map((shot) => (
                      <div
                        key={shot}
                        className="relative group aspect-video rounded-xl overflow-hidden border border-white/10 bg-[#060912]"
                      >
                        <img
                          src={shot}
                          alt="Screenshot"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeScreenshot(shot)}
                          aria-label="Remove screenshot"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <FiTrash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Field>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-300 bg-white/[0.05] border border-white/10 hover:bg-white/[0.1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingThumb || uploadingShot}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#04060a] bg-gradient-to-r from-[#22f2c8] to-[#38bdf8] hover:shadow-[0_0_24px_rgba(34,242,200,0.35)] disabled:opacity-60 cursor-pointer"
                >
                  {saving
                    ? "Saving..."
                    : initialProject
                      ? "Save Changes"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

function inputCls(hasError) {
  return `w-full px-4 py-3 rounded-xl bg-[#070b14] border text-sm text-white placeholder:text-slate-600 focus:outline-none transition-all ${
    hasError
      ? "border-rose-500/80"
      : "border-white/10 hover:border-white/20 focus:border-[#22f2c8]/70"
  }`;
}

const Field = ({ label, error, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="font-mono-tech text-[11px] uppercase tracking-[0.15em] text-slate-400">
      {label}
    </label>
    {children}
    {error && <p className="text-xs text-rose-400">{error}</p>}
  </div>
);

export default ProjectFormModal;
