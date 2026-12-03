const Post = require("../models/Post");
const makeUniqueSlug = require("../utils/uniqueSlug");

async function migratePosts() {
  try {
    const oldPosts = await Post.find({
      $or: [
        { slug: { $exists: false } },
        { slug: "" },
        { slug: null },
        { excerpt: { $exists: false } },
        { excerpt: "" }
      ]
    });

    for (const post of oldPosts) {
      try {
        if (!post.slug) post.slug = await makeUniqueSlug(post.title, post._id);
        await post.save();
      } catch (error) {
        console.log(`Could not update post "${post.title}":`, error.message);
      }
    }

    if (oldPosts.length > 0) {
      console.log(`${oldPosts.length} older post(s) updated`);
    }
  } catch (error) {
    console.error("Post migration failed:", error.message);
  }
}

module.exports = migratePosts;
