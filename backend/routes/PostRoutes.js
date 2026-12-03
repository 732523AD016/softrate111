const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const uploadImage = require("../middleware/uploadMiddleware");
const controller = require("../controllers/PostController");

const router = express.Router();

router.param("id", validateObjectId);

router.get("/", controller.getPosts);
router.get("/trending", controller.getTrendingPosts);
router.get("/featured", controller.getFeaturedPosts);
router.get("/slug/:slug", controller.getPostBySlug);
router.get("/related/:id", controller.getRelatedPosts);
router.get("/adjacent/:id", controller.getAdjacentPosts);
router.post("/:id/view", controller.recordView);

router.get("/manage", authMiddleware, controller.getManagePosts);
router.get("/:id/edit", authMiddleware, controller.getPostForEdit);
router.post("/upload-image", authMiddleware, ...uploadImage("image"), controller.uploadContentImage);
router.post("/", authMiddleware, ...uploadImage("image"), controller.createPost);
router.put("/:id", authMiddleware, ...uploadImage("image"), controller.updatePost);
router.delete("/:id", authMiddleware, controller.deletePost);

module.exports = router;
