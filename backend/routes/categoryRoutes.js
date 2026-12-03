const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const { staffOnly } = require("../middleware/roleMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const controller = require("../controllers/categoryController");

const router = express.Router();

router.param("id", validateObjectId);

router.get("/", controller.getCategories);
router.post("/", authMiddleware, staffOnly, controller.addCategory);
router.put("/:id", authMiddleware, staffOnly, controller.updateCategory);
router.delete("/:id", authMiddleware, staffOnly, controller.deleteCategory);

module.exports = router;
