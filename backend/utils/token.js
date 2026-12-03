const jwt = require("jsonwebtoken");

const JWT_OPTIONS = {
  issuer: "blogspace-api"
};

const COOKIE_NAME = "token";
const ONE_DAY = 24 * 60 * 60 * 1000;

function createToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      issuer: JWT_OPTIONS.issuer,
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );
}

function getCookieOptions() {
  const sameSite = process.env.COOKIE_SAMESITE || "lax";
  const secure = process.env.NODE_ENV === "production" || sameSite === "none";

  return { httpOnly: true, secure, sameSite, path: "/" };
}

function sendTokenCookie(res, user) {
  res.cookie(COOKIE_NAME, createToken(user), { ...getCookieOptions(), maxAge: ONE_DAY });
}

function clearTokenCookie(res) {
  res.clearCookie(COOKIE_NAME, getCookieOptions());
}

function readCookie(req, name) {
  const header = req.headers.cookie || "";

  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");

    if (key === name) return decodeURIComponent(rest.join("="));
  }

  return "";
}

module.exports = {
  JWT_OPTIONS,
  COOKIE_NAME,
  createToken,
  sendTokenCookie,
  clearTokenCookie,
  readCookie
};
