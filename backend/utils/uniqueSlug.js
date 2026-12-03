const Post = require("../models/Post");
const makeSlug = require("./makeSlug");

async function makeUniqueSlug(text, postId = null) {
  const baseSlug = makeSlug(text) || "blog";
  let slug = baseSlug;
  let count = 1;

  while (true) {
    const filter = { slug };
    if (postId) filter._id = { $ne: postId };

    const used = await Post.exists(filter);
    if (!used) return slug;

    slug = `${baseSlug}-${count}`;
    count++;
  }
}

module.exports = makeUniqueSlug;
