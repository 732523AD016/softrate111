require("dotenv").config();

const mongoose = require("mongoose");
const Category = require("../models/Category");
const Post = require("../models/Post");
const seedCategories = require("../config/seedCategories");

const { defaultCategories } = seedCategories;

const moves = {
  Technology: "Technology & Innovation",
  "Web Development": "Web and Mobile App Development",
  "AI & ML": "Artificial Intelligence & Machine Learning",
  Business: "Industry Insights"
};

async function resetCategories() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await seedCategories();

    for (const [oldName, newName] of Object.entries(moves)) {
      const result = await Post.updateMany({ category: oldName }, { category: newName });

      if (result.modifiedCount > 0) {
        console.log(`${result.modifiedCount} post(s) moved: ${oldName} -> ${newName}`);
      }
    }

    const oldCategories = await Category.find({ name: { $nin: defaultCategories } });

    for (const category of oldCategories) {
      const postCount = await Post.countDocuments({ category: category.name });

      if (postCount === 0) {
        await category.deleteOne();
        console.log(`Removed unused category: ${category.name}`);
      } else {
        console.log(`Kept "${category.name}" (${postCount} post(s) still use it)`);
      }
    }

    console.log("Categories are ready.");
  } catch (error) {
    console.log("Reset failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

resetCategories();
