export function isValidUrlOrRelativePath(value) {
  if (!value) return true;
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeStringArray(input) {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function validateProjectPayload(body, { isCreate = false } = {}) {
  const errors = {};
  const data = {};

  if (isCreate || body.title !== undefined) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) errors.title = "Project title is required";
    else if (title.length > 120) errors.title = "Title must be under 120 characters";
    else data.title = title;
  }

  if (body.slug !== undefined) {
    data.slug = typeof body.slug === "string" ? body.slug.trim() : "";
  }

  if (isCreate || body.shortDescription !== undefined) {
    const shortDescription =
      typeof body.shortDescription === "string"
        ? body.shortDescription.trim()
        : "";
    if (!shortDescription)
      errors.shortDescription = "Short description is required";
    else if (shortDescription.length > 320)
      errors.shortDescription = "Short description must be under 320 characters";
    else data.shortDescription = shortDescription;
  }

  if (body.fullDescription !== undefined) {
    const fullDescription =
      typeof body.fullDescription === "string"
        ? body.fullDescription.trim()
        : "";
    if (fullDescription.length > 5000)
      errors.fullDescription = "Full description must be under 5000 characters";
    else data.fullDescription = fullDescription;
  }

  if (body.technologies !== undefined) {
    data.technologies = sanitizeStringArray(body.technologies).slice(0, 25);
  }

  if (body.thumbnail !== undefined) {
    const thumbnail =
      typeof body.thumbnail === "string" ? body.thumbnail.trim() : "";
    if (!isValidUrlOrRelativePath(thumbnail))
      errors.thumbnail = "Thumbnail must be a valid URL or relative path";
    else data.thumbnail = thumbnail;
  }

  if (body.screenshots !== undefined) {
    const screenshots = sanitizeStringArray(body.screenshots).slice(0, 12);
    const invalid = screenshots.some((s) => !isValidUrlOrRelativePath(s));
    if (invalid)
      errors.screenshots = "All screenshots must be valid URLs or relative paths";
    else data.screenshots = screenshots;
  }

  if (body.githubUrl !== undefined) {
    const githubUrl =
      typeof body.githubUrl === "string" ? body.githubUrl.trim() : "";
    if (!isValidUrlOrRelativePath(githubUrl))
      errors.githubUrl = "GitHub URL must be a valid http/https URL";
    else data.githubUrl = githubUrl;
  }

  if (body.liveDemoUrl !== undefined) {
    const liveDemoUrl =
      typeof body.liveDemoUrl === "string" ? body.liveDemoUrl.trim() : "";
    if (!isValidUrlOrRelativePath(liveDemoUrl))
      errors.liveDemoUrl = "Live demo URL must be a valid http/https URL";
    else data.liveDemoUrl = liveDemoUrl;
  }

  if (body.category !== undefined) {
    const category =
      typeof body.category === "string"
        ? body.category.trim().toLowerCase()
        : "";
    data.category = category || "fullstack";
  } else if (isCreate) {
    data.category = "fullstack";
  }

  if (body.featured !== undefined) {
    data.featured = Boolean(body.featured);
  }

  if (body.status !== undefined) {
    if (!["draft", "published"].includes(body.status)) {
      errors.status = "Status must be either 'draft' or 'published'";
    } else {
      data.status = body.status;
    }
  }

  if (body.displayOrder !== undefined) {
    const num = Number(body.displayOrder);
    if (!Number.isFinite(num) || num < 0) {
      errors.displayOrder = "Display order must be a non-negative number";
    } else {
      data.displayOrder = Math.floor(num);
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}
