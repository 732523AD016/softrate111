const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const controller = require("../controllers/settingController");

const router = express.Router();

router.get("/", controller.getSettings);
router.put("/", authMiddleware, adminOnly, controller.updateSettings);

module.exports = router;
