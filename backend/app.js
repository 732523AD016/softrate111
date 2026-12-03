const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const { getAllowedOrigins } = require("./utils/siteUrl");
const HttpError = require("./utils/httpError");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/PostRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const tagRoutes = require("./routes/tagRoutes");
const settingRoutes = require("./routes/settingRoutes");
const seoRoutes = require("./routes/seoRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

const allowedOrigins = getAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new HttpError(403, "This website is not allowed to use the API"));
    },
    credentials: true // lets the browser send the login cookie
  })
);

const skipInTests = () => process.env.NODE_ENV === "test";

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  skip: skipInTests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skip: skipInTests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again in 15 minutes." }
});

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

app.use("/uploads", express.static(path.join(__dirname, "uploads"), { maxAge: "7d" }));

app.get("/", (req, res) => {
  res.json({ message: "BlogSpace API is running" });
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  skip: skipInTests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many messages. Please try again later." }
});

app.use("/api", apiLimiter);
app.use("/api/contact", contactLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/blogs", postRoutes);
app.use("/api/posts", postRoutes); // old address, kept so nothing breaks
app.use("/api/admin", adminRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/tags", tagRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/contact", contactRoutes);

app.use("/", seoRoutes);
app.use("/api/seo", seoRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
