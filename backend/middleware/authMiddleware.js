const jwt = require("jsonwebtoken");
const User = require("../models/User");
const HttpError = require("../utils/httpError");
const { JWT_OPTIONS, COOKIE_NAME, readCookie } = require("../utils/token");

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

function findToken(req) {
  const cookieToken = readCookie(req, COOKIE_NAME);

  if (cookieToken) return { token: cookieToken, fromCookie: true };

  const header = req.headers.authorization || "";

  if (header.startsWith("Bearer ")) {
    return { token: header.split(" ")[1], fromCookie: false };
  }

  return { token: "", fromCookie: false };
}

async function authMiddleware(req, res, next) {
  const { token, fromCookie } = findToken(req);

  if (!token) {
    throw new HttpError(401, "Please login first");
  }

  if (fromCookie && !SAFE_METHODS.includes(req.method)) {
    if (req.headers["x-requested-with"] !== "XMLHttpRequest") {
      throw new HttpError(403, "Request blocked");
    }
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: JWT_OPTIONS.issuer
    });
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }

  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    throw new HttpError(401, "This account no longer exists");
  }

  req.user = { id: user._id.toString(), role: user.role, name: user.name };
  next();
}

module.exports = authMiddleware;
