function getAllowedOrigins() {
  const value = process.env.FRONTEND_URL || "http://localhost:5173";

  return value
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean);
}

function getSiteUrl() {
  return getAllowedOrigins()[0];
}

module.exports = { getAllowedOrigins, getSiteUrl };
