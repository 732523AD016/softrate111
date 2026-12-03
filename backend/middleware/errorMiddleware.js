function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = err.status || 500;
  let message = err.message;

  if (err.code === "LIMIT_FILE_SIZE") {
    status = 400;
    message = "Image must be smaller than 5 MB";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((item) => item.message).join(", ");
  } else if (err.code === 11000) {
    status = 400;
    message = "This value already exists";
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON data";
  }

  if (status >= 500) {
    console.error(err);
    message = "Server error";
  }

  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
