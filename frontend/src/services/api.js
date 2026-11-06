async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      };

  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }
  return data;
}

// Public API
export const publicApi = {
  getProjects: (category) => {
    const qs =
      category && category !== "all"
        ? `?category=${encodeURIComponent(category)}`
        : "";
    return request(`/api/projects${qs}`);
  },
  getFeaturedProjects: () => request("/api/projects/featured"),
  getProjectBySlug: (slug) =>
    request(`/api/projects/${encodeURIComponent(slug)}`),
  getSettings: () => request("/api/settings"),
};

// Protected Admin API
export const adminApi = {
  login: (email, password) =>
    request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () =>
    request("/api/admin/logout", {
      method: "POST",
    }),
  me: () => request("/api/admin/me"),
  getStats: () => request("/api/admin/stats"),
  getProjects: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        qs.set(k, String(v));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/api/admin/projects${suffix}`);
  },
  createProject: (payload) =>
    request("/api/admin/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProject: (id, payload) =>
    request(`/api/admin/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteProject: (id) =>
    request(`/api/admin/projects/${id}`, {
      method: "DELETE",
    }),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
  },
  getSettings: () => request("/api/admin/settings"),
  updateSettings: (payload) =>
    request("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};
