const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const { staffOnly } = require("../middleware/roleMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const controller = require("../controllers/tagController");

const router = express.Router();

router.param("id", validateObjectId);

router.get("/", controller.getTags);
router.post("/", authMiddleware, staffOnly, controller.addTag);
router.put("/:id", authMiddleware, staffOnly, controller.updateTag);
router.delete("/:id", authMiddleware, staffOnly, controller.deleteTag);

module.exports = router;
