const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const uploadImage = require("../middleware/uploadMiddleware");
const controller = require("../controllers/authController");

const router = express.Router();

router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/logout", controller.logout);
router.get("/profile", authMiddleware, controller.getProfile);
router.put(
  "/profile",
  authMiddleware,
  ...uploadImage("photo", { width: 400, square: true }),
  controller.updateProfile
);

module.exports = router;
