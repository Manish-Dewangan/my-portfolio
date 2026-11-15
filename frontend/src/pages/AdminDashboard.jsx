import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowDown,
  FiArrowUp,
  FiCheckCircle,
  FiEdit2,
  FiExternalLink,
  FiEye,
  FiFolder,
  FiGrid,
  FiLogOut,
  FiPlus,
  FiSearch,
  FiStar,
  FiTrash2,
  FiMenu,
  FiX,
  FiGlobe,
  FiFileText,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { adminApi } from "../services/api";
import ProjectFormModal from "../components/admin/ProjectFormModal";
import ProjectPreviewModal from "../components/admin/ProjectPreviewModal";
import ConfirmDialog from "../components/admin/ConfirmDialog";

const AdminDashboard = () => {
  const { admin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    featured: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [previewProject, setPreviewProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  // Resume settings state
  const [resumeUrl, setResumeUrl] = useState("");
  const [savedResumeUrl, setSavedResumeUrl] = useState("");
  const [resumeUpdatedAt, setResumeUpdatedAt] = useState(null);
  const [savingResume, setSavingResume] = useState(false);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, statsRes] = await Promise.all([
        adminApi.getProjects(),
        adminApi.getStats(),
      ]);
      setProjects(Array.isArray(projRes.projects) ? projRes.projects : []);
      setStats(
        statsRes.stats || { total: 0, published: 0, draft: 0, featured: 0 },
      );
    } catch (err) {
      showToast("error", err.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.getProjects(),
      adminApi.getStats(),
      adminApi.getSettings(),
    ])
      .then(([projRes, statsRes, settingsRes]) => {
        if (!active) return;
        setProjects(Array.isArray(projRes.projects) ? projRes.projects : []);
        setStats(
          statsRes.stats || { total: 0, published: 0, draft: 0, featured: 0 },
        );
        const currentUrl = settingsRes?.settings?.resumeUrl || "";
        setResumeUrl(currentUrl);
        setSavedResumeUrl(currentUrl);
        setResumeUpdatedAt(settingsRes?.settings?.updatedAt || null);
      })
      .catch((err) => {
        if (!active) return;
        showToast("error", err.message || "Failed to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSaveResume = async (e) => {
    e.preventDefault();
    const trimmed = resumeUrl.trim();
    if (
      trimmed &&
      !trimmed.startsWith("/") &&
      !/^https?:\/\//i.test(trimmed)
    ) {
      showToast(
        "error",
        "Resume URL must start with https://, http://, or /.",
      );
      return;
    }

    setSavingResume(true);
    try {
      const res = await adminApi.updateSettings({ resumeUrl: trimmed });
      const nextUrl = res?.settings?.resumeUrl || "";
      setResumeUrl(nextUrl);
      setSavedResumeUrl(nextUrl);
      setResumeUpdatedAt(res?.settings?.updatedAt || null);
      showToast("success", "Resume PDF link updated in MongoDB.");
    } catch (err) {
      showToast("error", err.message || "Failed to update resume link.");
    } finally {
      setSavingResume(false);
    }
  };

  const categories = useMemo(
    () => ["all", ...new Set(projects.map((p) => p.category).filter(Boolean))],
    [projects],
  );

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter)
        return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hitTitle = p.title?.toLowerCase().includes(q);
        const hitDesc = p.shortDescription?.toLowerCase().includes(q);
        const hitTech = p.technologies?.some((t) =>
          t.toLowerCase().includes(q),
        );
        if (!hitTitle && !hitDesc && !hitTech) return false;
      }
      return true;
    });
  }, [projects, statusFilter, categoryFilter, search]);

  const openCreate = () => {
    setEditingProject(null);
    setFormOpen(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setFormOpen(true);
  };

  const handleSaved = (_project, action) => {
    showToast(
      "success",
      action === "created"
        ? "Project created and saved to MongoDB."
        : "Project updated in MongoDB.",
    );
    loadDashboard();
  };

  const handleToggleStatus = async (project) => {
    const nextStatus = project.status === "published" ? "draft" : "published";
    try {
      await adminApi.updateProject(project._id, { status: nextStatus });
      showToast(
        "success",
        nextStatus === "published"
          ? `"${project.title}" published live.`
          : `"${project.title}" moved to draft.`,
      );
      loadDashboard();
    } catch (err) {
      showToast("error", err.message || "Could not update status.");
    }
  };

  const handleToggleFeatured = async (project) => {
    try {
      await adminApi.updateProject(project._id, { featured: !project.featured });
      showToast(
        "success",
        !project.featured
          ? `"${project.title}" marked as featured.`
          : `"${project.title}" removed from featured.`,
      );
      loadDashboard();
    } catch (err) {
      showToast("error", err.message || "Could not update featured state.");
    }
  };

  const handleReorder = async (index, direction) => {
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= filteredProjects.length) return;
    const current = filteredProjects[index];
    const target = filteredProjects[swapIndex];

    const orderA = current.displayOrder;
    const orderB = target.displayOrder === orderA ? orderA + direction : target.displayOrder;

    try {
      await Promise.all([
        adminApi.updateProject(current._id, { displayOrder: Math.max(0, orderB) }),
        adminApi.updateProject(target._id, { displayOrder: Math.max(0, orderA) }),
      ]);
      showToast("success", "Display order updated.");
      loadDashboard();
    } catch (err) {
      showToast("error", err.message || "Could not reorder projects.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteProject(deleteTarget._id);
      showToast("success", `"${deleteTarget.title}" deleted.`);
      setDeleteTarget(null);
      loadDashboard();
    } catch (err) {
      showToast("error", err.message || "Failed to delete project.");
    } finally {
      setDeleting(false);
    }
  };

  const statCards = [
    { label: "Total Projects", value: stats.total, icon: FiFolder, color: "#22f2c8" },
    { label: "Published", value: stats.published, icon: FiGlobe, color: "#4ade80" },
    { label: "Drafts", value: stats.draft, icon: FiFileText, color: "#94a3b8" },
    { label: "Featured", value: stats.featured, icon: FiStar, color: "#f59e0b" },
  ];

  const sidebarProps = {
    admin,
    activeTab,
    setActiveTab,
    setSidebarOpen,
    openCreate,
    logout,
  };

  return (
    <div className="min-h-screen bg-[#04060a] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-white/[0.08] bg-[#070b14]/85 backdrop-blur-xl sticky top-0 h-screen">
        <SidebarNav {...sidebarProps} />
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-[180] bg-black/70 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-[190] w-64 bg-[#070b14] border-r border-white/10 lg:hidden"
            >
              <SidebarNav {...sidebarProps} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-white/[0.08] bg-[#04060a]/85 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display font-bold text-xl sm:text-2xl text-white">
                {activeTab === "overview"
                  ? "Dashboard Overview"
                  : activeTab === "resume"
                    ? "Resume Settings"
                    : "Manage Projects"}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                {activeTab === "resume"
                  ? "Update your live Resume PDF URL across Hero and About sections."
                  : "Changes saved here sync instantly to your public MongoDB portfolio."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#04060a] bg-gradient-to-r from-[#22f2c8] to-[#38bdf8] shadow-[0_0_20px_rgba(34,242,200,0.3)] hover:shadow-[0_0_32px_rgba(34,242,200,0.48)] transition-shadow cursor-pointer shrink-0"
          >
            <FiPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Project</span>
            <span className="sm:hidden">New</span>
          </button>
        </header>

        <div className="p-5 sm:p-8 space-y-8 max-w-7xl mx-auto">
          {/* Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className={`fixed top-20 right-5 z-[300] flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm border backdrop-blur-xl shadow-2xl ${
                  toast.type === "success"
                    ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-300"
                    : "bg-rose-950/90 border-rose-500/40 text-rose-300"
                }`}
              >
                <FiCheckCircle className="w-4 h-4 shrink-0" />
                <span>{toast.message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Resume Settings Tab */}
          {activeTab === "resume" ? (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 max-w-3xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#22f2c8]/12 border border-[#22f2c8]/30 flex items-center justify-center text-[#22f2c8] shrink-0">
                    <FiFileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Resume PDF Link
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Supports Cloudinary PDF, Google Drive share link, any HTTPS PDF URL, or local path.
                    </p>
                  </div>
                </div>

                {savedResumeUrl && (
                  <a
                    href={savedResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs font-medium text-white hover:border-[#22f2c8]/50 hover:text-[#22f2c8] transition-colors shrink-0"
                  >
                    <FiExternalLink className="w-3.5 h-3.5" />
                    Open Current PDF
                  </a>
                )}
              </div>

              <form onSubmit={handleSaveResume} className="space-y-5">
                <div className="space-y-2">
                  <label
                    htmlFor="resume-url-input"
                    className="block font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400"
                  >
                    Resume PDF URL
                  </label>
                  <input
                    id="resume-url-input"
                    type="text"
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/.../resume.pdf"
                    className="w-full px-4 py-3.5 rounded-xl bg-[#070b14] border border-white/10 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-[#22f2c8]/70"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      Current live:{" "}
                      <span className="font-mono-tech text-slate-300 break-all">
                        {savedResumeUrl || "/Manish_Dewangan_Resume.pdf"}
                      </span>
                    </span>
                    {resumeUpdatedAt && (
                      <span className="font-mono-tech">
                        Updated {new Date(resumeUpdatedAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingResume}
                    className="px-6 py-3 rounded-full text-sm font-semibold text-[#04060a] bg-gradient-to-r from-[#22f2c8] to-[#38bdf8] shadow-[0_0_20px_rgba(34,242,200,0.3)] hover:shadow-[0_0_32px_rgba(34,242,200,0.48)] disabled:opacity-60 transition-shadow cursor-pointer"
                  >
                    {savingResume ? "Saving..." : "Save Resume Link"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResumeUrl("/Manish_Dewangan_Resume.pdf")}
                    className="px-5 py-3 rounded-full text-xs font-medium text-slate-300 bg-white/[0.05] border border-white/10 hover:border-white/25 hover:text-white transition-colors cursor-pointer"
                  >
                    Use Local Default PDF
                  </button>
                </div>
              </form>
            </div>
          ) : (
          <>
          {/* Overview KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="glass-panel rounded-2xl p-5 space-y-3">
                <div
                  className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center"
                  style={{ color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-hero text-3xl font-extrabold text-white">
                    {value}
                  </p>
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400 mt-0.5">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Search & Filters */}
          <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects by title, description, or tech..."
                className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#070b14] border border-white/10 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-[#22f2c8]/60"
              />
            </div>

            <div className="flex gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[#070b14] border border-white/10 text-sm text-white focus:outline-none focus:border-[#22f2c8]/60"
              >
                <option value="all" className="bg-[#070b14]">
                  All Status
                </option>
                <option value="published" className="bg-[#070b14]">
                  Published
                </option>
                <option value="draft" className="bg-[#070b14]">
                  Draft
                </option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[#070b14] border border-white/10 text-sm text-white capitalize focus:outline-none focus:border-[#22f2c8]/60"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#070b14] capitalize">
                    {cat === "all" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Projects List */}
          {loading ? (
            <div className="grid grid-cols-1 gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 rounded-2xl glass-panel animate-pulse" />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center space-y-4">
              <p className="font-display text-xl font-bold text-white">
                No projects match your filters
              </p>
              <p className="text-sm text-slate-400">
                Try clearing your search or add a new portfolio project.
              </p>
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-[#04060a] bg-[#22f2c8] cursor-pointer"
              >
                <FiPlus className="w-4 h-4" />
                Add First Project
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProjects.map((project, index) => (
                <div
                  key={project._id}
                  className="glass-panel glass-panel-hover rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 md:items-center"
                >
                  {/* Thumbnail */}
                  <div className="w-full md:w-36 aspect-video rounded-xl overflow-hidden bg-[#060912] border border-white/10 shrink-0">
                    {project.thumbnail ? (
                      <img
                        src={project.thumbnail}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-600">
                        No Image
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-[11px] text-slate-500">
                        #{project.displayOrder}
                      </span>
                      <h3 className="font-display text-lg font-bold text-white truncate">
                        {project.title}
                      </h3>
                      <span className="font-mono-tech text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300 border border-white/10">
                        {project.category}
                      </span>
                      <span
                        className={`font-mono-tech text-[10px] uppercase px-2 py-0.5 rounded-full border ${
                          project.status === "published"
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            : "bg-slate-500/15 text-slate-300 border-white/15"
                        }`}
                      >
                        {project.status}
                      </span>
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                          <FiStar className="w-2.5 h-2.5" />
                          Featured
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-400 line-clamp-1">
                      {project.shortDescription}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {project.technologies?.slice(0, 6).map((t) => (
                        <span
                          key={t}
                          className="font-mono-tech text-[10px] px-2 py-0.5 rounded-full bg-[#22f2c8]/10 text-[#22f2c8]/90 border border-[#22f2c8]/20"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => handleReorder(index, -1)}
                      disabled={index === 0}
                      title="Move up"
                      aria-label={`Move ${project.title} up`}
                      className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:border-[#22f2c8]/50 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                    >
                      <FiArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(index, 1)}
                      disabled={index === filteredProjects.length - 1}
                      title="Move down"
                      aria-label={`Move ${project.title} down`}
                      className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:border-[#22f2c8]/50 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                    >
                      <FiArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(project)}
                      title={project.featured ? "Remove featured" : "Mark featured"}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                        project.featured
                          ? "bg-amber-500/20 border-amber-400/40 text-amber-300"
                          : "bg-white/[0.04] border-white/10 text-slate-400 hover:text-amber-300"
                      }`}
                    >
                      <FiStar className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(project)}
                      className="px-3 h-8 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] font-medium text-slate-200 hover:border-[#22f2c8]/50 cursor-pointer"
                    >
                      {project.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewProject(project)}
                      title="Preview"
                      aria-label={`Preview ${project.title}`}
                      className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:text-[#22f2c8] flex items-center justify-center cursor-pointer"
                    >
                      <FiEye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      title="Edit"
                      aria-label={`Edit ${project.title}`}
                      className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:text-[#22f2c8] flex items-center justify-center cursor-pointer"
                    >
                      <FiEdit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      title="Delete"
                      aria-label={`Delete ${project.title}`}
                      className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 text-slate-400 hover:border-rose-500/40 hover:text-rose-400 flex items-center justify-center cursor-pointer"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          </>
          )}
        </div>
      </main>

      <ProjectFormModal
        open={formOpen}
        initialProject={editingProject}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
        onPreview={(draft) => setPreviewProject(draft)}
      />

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}" from MongoDB? This cannot be undone.`
            : ""
        }
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const SidebarNav = ({
  admin,
  activeTab,
  setActiveTab,
  setSidebarOpen,
  openCreate,
  logout,
}) => (
  <div className="flex flex-col h-full p-5">
    <div className="flex items-center justify-between mb-8">
      <div>
        <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#22f2c8]">
          Portfolio CMS
        </p>
        <h2 className="font-display font-bold text-lg text-white">
          Admin Console
        </h2>
      </div>
      <button
        type="button"
        onClick={() => setSidebarOpen(false)}
        aria-label="Close sidebar"
        className="lg:hidden w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-slate-300"
      >
        <FiX className="w-4 h-4" />
      </button>
    </div>

    <nav className="space-y-1.5 flex-1">
      {[
        { id: "overview", label: "Overview", icon: FiGrid },
        { id: "projects", label: "Manage Projects", icon: FiFolder },
        { id: "resume", label: "Resume Link", icon: FiFileText },
      ].map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => {
            setActiveTab(id);
            setSidebarOpen(false);
          }}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
            activeTab === id
              ? "bg-[#22f2c8]/15 text-[#22f2c8] border border-[#22f2c8]/30"
              : "text-slate-300 hover:bg-white/[0.05] hover:text-white border border-transparent"
          }`}
        >
          <Icon className="w-4 h-4" />
          <span>{label}</span>
        </button>
      ))}

      <button
        type="button"
        onClick={() => {
          openCreate();
          setSidebarOpen(false);
        }}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/[0.05] hover:text-white border border-transparent transition-all cursor-pointer"
      >
        <FiPlus className="w-4 h-4 text-[#22f2c8]" />
        <span>Add New Project</span>
      </button>

      <Link
        to="/"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/[0.05] hover:text-white border border-transparent transition-all"
      >
        <FiExternalLink className="w-4 h-4" />
        <span>View Public Site</span>
      </Link>
    </nav>

    <div className="pt-5 border-t border-white/10 space-y-3">
      <div className="px-3">
        <p className="text-xs font-semibold text-white truncate">
          {admin?.name || "Admin"}
        </p>
        <p className="text-[11px] font-mono-tech text-slate-500 truncate">
          {admin?.email}
        </p>
      </div>
      <button
        type="button"
        onClick={logout}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition-colors cursor-pointer"
      >
        <FiLogOut className="w-3.5 h-3.5" />
        <span>Sign Out</span>
      </button>
    </div>
  </div>
);

export default AdminDashboard;
