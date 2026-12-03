const Tag = require("../models/Tag");
const Post = require("../models/Post");
const HttpError = require("../utils/httpError");
const makeSlug = require("../utils/makeSlug");

async function getTags(req, res) {
  const tags = await Tag.find().sort({ name: 1 });

  const counts = await Post.aggregate([
    { $match: { status: "published", publishAt: { $lte: new Date() } } },
    { $unwind: "$tags" },
    { $group: { _id: { $toLower: "$tags" }, total: { $sum: 1 } } }
  ]);

  const totals = Object.fromEntries(counts.map((item) => [item._id, item.total]));

  res.json(
    tags.map((tag) => ({
      ...tag.toObject(),
      postCount: totals[tag.name.toLowerCase()] || 0
    }))
  );
}

async function addTag(req, res) {
  const { name } = req.body;

  if (!name || !name.trim()) throw new HttpError(400, "Tag name is required");

  const slug = makeSlug(name);
  const exists = await Tag.exists({ $or: [{ name: name.trim() }, { slug }] });

  if (exists) throw new HttpError(400, "Tag already exists");

  const tag = await Tag.create({ name: name.trim(), slug });

  res.status(201).json(tag);
}

async function updateTag(req, res) {
  const tag = await Tag.findById(req.params.id);

  if (!tag) throw new HttpError(404, "Tag not found");

  const { name } = req.body;

  if (!name || !name.trim()) throw new HttpError(400, "Tag name is required");

  const slug = makeSlug(name);
  const exists = await Tag.exists({ slug, _id: { $ne: tag._id } });

  if (exists) throw new HttpError(400, "Tag already exists");

  const oldName = tag.name;
  tag.name = name.trim();
  tag.slug = slug;
  await tag.save();

  await Post.updateMany({ tags: oldName }, { $set: { "tags.$[item]": tag.name } }, {
    arrayFilters: [{ item: oldName }]
  });

  res.json(tag);
}

async function deleteTag(req, res) {
  const tag = await Tag.findByIdAndDelete(req.params.id);

  if (!tag) throw new HttpError(404, "Tag not found");

  await Post.updateMany({ tags: tag.name }, { $pull: { tags: tag.name } });

  res.json({ message: "Tag deleted" });
}

module.exports = { getTags, addTag, updateTag, deleteTag };
