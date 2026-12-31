const Category = require("../models/Category");
const makeSlug = require("../utils/makeSlug");

const defaultCategories = [
  "Software Development",
  "Artificial Intelligence & Machine Learning",
  "Web and Mobile App Development",
  "Technology & Innovation",
  "Cybersecurity",
  "Cloud Computing",
  "Industry Insights"
];

async function seedCategories() {
  try {
    for (const name of defaultCategories) {
      const slug = makeSlug(name);

      const exists = await Category.exists({ $or: [{ name }, { slug }] });
      if (!exists) await Category.create({ name, slug });
    }

    const withoutSlug = await Category.find({ $or: [{ slug: { $exists: false } }, { slug: "" }] });

    for (const category of withoutSlug) {
      category.slug = makeSlug(category.name);
      await category.save();
    }

    console.log("Categories ready");
  } catch (error) {
    console.error("Category seeding failed:", error.message);
  }
}

module.exports = seedCategories;
module.exports.defaultCategories = defaultCategories;
