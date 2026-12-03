const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const { adminOnly, staffOnly } = require("../middleware/roleMiddleware");
const uploadImage = require("../middleware/uploadMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const controller = require("../controllers/adminController");

const router = express.Router();

router.param("id", validateObjectId);
router.use(authMiddleware);

router.get("/dashboard", staffOnly, controller.getDashboard);

router.get("/users", adminOnly, controller.getUsers);
router.patch("/users/:id/role", adminOnly, controller.changeUserRole);
router.delete("/users/:id", adminOnly, controller.deleteUser);
router.patch("/posts/:id/featured", adminOnly, controller.toggleFeatured);

router.get("/authors", adminOnly, controller.getAuthors);
router.put(
  "/authors/:id",
  adminOnly,
  ...uploadImage("photo", { width: 400, square: true }),
  controller.updateAuthor
);

router.get("/messages", adminOnly, controller.getMessages);
router.patch("/messages/:id/read", adminOnly, controller.markMessageRead);
router.delete("/messages/:id", adminOnly, controller.deleteMessage);

module.exports = router;
