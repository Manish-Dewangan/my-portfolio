export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.status || 500;

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Image size must not exceed 5 MB." });
  }

  if (err.name === "ValidationError") {
    const errors = {};
    for (const [key, detail] of Object.entries(err.errors || {})) {
      errors[key] = detail.message;
    }
    return res.status(400).json({ message: "Validation failed", errors });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource identifier." });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res
      .status(409)
      .json({ message: `A record with that ${field} already exists.` });
  }

  if (status >= 500) {
    console.error("Server error:", err);
  }

  return res.status(status).json({
    message:
      status >= 500 ? "Internal server error. Please try again." : err.message,
  });
}
