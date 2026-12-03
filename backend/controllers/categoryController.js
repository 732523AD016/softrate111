const Category = require("../models/Category");
const Post = require("../models/Post");
const HttpError = require("../utils/httpError");
const makeSlug = require("../utils/makeSlug");

async function getCategories(req, res) {
  const categories = await Category.find().sort({ name: 1 });

  const counts = await Post.aggregate([
    { $match: { status: "published", publishAt: { $lte: new Date() } } },
    { $group: { _id: "$category", total: { $sum: 1 } } }
  ]);

  const totals = Object.fromEntries(counts.map((item) => [item._id, item.total]));

  res.json(
    categories.map((category) => ({
      ...category.toObject(),
      postCount: totals[category.name] || 0
    }))
  );
}

async function addCategory(req, res) {
  const { name, description } = req.body;

  if (!name || !name.trim()) {
    throw new HttpError(400, "Category name is required");
  }

  const slug = makeSlug(name);
  const exists = await Category.exists({ $or: [{ name: name.trim() }, { slug }] });

  if (exists) throw new HttpError(400, "Category already exists");

  const category = await Category.create({
    name: name.trim(),
    slug,
    description: description || ""
  });

  res.status(201).json(category);
}

async function updateCategory(req, res) {
  const category = await Category.findById(req.params.id);

  if (!category) throw new HttpError(404, "Category not found");

  const { name, description } = req.body;
  const oldName = category.name;

  if (name && name.trim()) {
    const slug = makeSlug(name);
    const exists = await Category.exists({ slug, _id: { $ne: category._id } });

    if (exists) throw new HttpError(400, "Category already exists");

    category.name = name.trim();
    category.slug = slug;
  }

  if (description !== undefined) category.description = description;

  await category.save();

  if (category.name !== oldName) {
    await Post.updateMany({ category: oldName }, { category: category.name });
  }

  res.json(category);
}

async function deleteCategory(req, res) {
  const category = await Category.findById(req.params.id);

  if (!category) throw new HttpError(404, "Category not found");

  const postsUsingIt = await Post.countDocuments({ category: category.name });

  if (postsUsingIt > 0) {
    throw new HttpError(
      400,
      `${postsUsingIt} post(s) still use this category. Move them first.`
    );
  }

  await category.deleteOne();

  res.json({ message: "Category deleted" });
}

module.exports = { getCategories, addCategory, updateCategory, deleteCategory };
