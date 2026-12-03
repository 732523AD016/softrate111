const Post = require("../models/Post");
const Category = require("../models/Category");
const Tag = require("../models/Tag");
const HttpError = require("../utils/httpError");
const { getSiteUrl } = require("../utils/siteUrl");
const { loadSettings } = require("./settingController");

function escapeXml(value) {
  const entities = { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" };

  return String(value).replace(/[<>&'"]/g, (char) => entities[char]);
}

function urlTag(path, lastModified) {
  const lastmod = lastModified ? `<lastmod>${lastModified.toISOString()}</lastmod>` : "";

  return `  <url><loc>${escapeXml(getSiteUrl() + path)}</loc>${lastmod}</url>`;
}

async function getSitemap(req, res) {
  const [posts, categories, tags] = await Promise.all([
    Post.find({
      status: "published",
      publishAt: { $lte: new Date() },
      slug: { $exists: true, $ne: "" }
    }).select("slug updatedAt"),
    Category.find().select("slug"),
    Tag.find().select("slug")
  ]);

  const urls = [
    urlTag("/"),
    urlTag("/blogs"),
    urlTag("/about"),
    urlTag("/contact"),
    ...categories.map((item) => urlTag(`/category/${item.slug}`)),
    ...tags.map((item) => urlTag(`/tag/${item.slug}`)),
    ...posts.map((post) => urlTag(`/blog/${post.slug}`, post.updatedAt))
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  res.type("application/xml").send(xml);
}

function getRobots(req, res) {
  const lines = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /create-blog",
    "Disallow: /edit-blog",
    "Disallow: /profile",
    "Disallow: /login",
    "Disallow: /register",
    "",
    `Sitemap: ${getSiteUrl()}/sitemap.xml`
  ];

  res.type("text/plain").send(lines.join("\n"));
}

function escapeHtml(value) {
  return escapeXml(value);
}

async function getSharePage(req, res) {
  const post = await Post.findOne({
    slug: req.params.slug,
    status: "published",
    publishAt: { $lte: new Date() }
  });

  if (!post) throw new HttpError(404, "Blog not found");

  const settings = await loadSettings();
  const articleUrl = `${getSiteUrl()}/blog/${post.slug}`;
  const title = post.seoTitle || post.title;
  const description = post.metaDescription || post.excerpt;
  const image = post.image
    ? `${req.protocol}://${req.get("host")}/uploads/${post.image}`
    : "";

  res.type("html").send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${escapeHtml(articleUrl)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${escapeHtml(settings.siteName)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(articleUrl)}" />
  ${image ? `<meta property="og:image" content="${escapeHtml(image)}" />` : ""}
  <meta name="twitter:card" content="summary_large_image" />
  <meta http-equiv="refresh" content="0;url=${escapeHtml(articleUrl)}" />
</head>
<body>
  <p><a href="${escapeHtml(articleUrl)}">Read: ${escapeHtml(post.title)}</a></p>
</body>
</html>`);
}

module.exports = { getSitemap, getRobots, getSharePage };
