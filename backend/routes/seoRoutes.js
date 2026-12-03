const express = require("express");
const controller = require("../controllers/seoController");

const router = express.Router();

router.get("/sitemap.xml", controller.getSitemap);
router.get("/robots.txt", controller.getRobots);
router.get("/share/blog/:slug", controller.getSharePage);

module.exports = router;
