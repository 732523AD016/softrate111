const Post = require("../models/Post");
const Category = require("../models/Category");
const Tag = require("../models/Tag");

const HttpError = require("../utils/httpError");
const makeSlug = require("../utils/makeSlug");
const makeUniqueSlug = require("../utils/uniqueSlug");
const { removeImage } = require("../utils/imageProcessor");
const { parseTags, escapeRegex } = require("../utils/postHelpers");

const AUTHOR_FIELDS = "name bio photo";
const STATUSES = ["draft", "published", "scheduled"];

function liveFilter() {
  return {
    status: "published",
    publishAt: { $lte: new Date() }
  };
}

function isTrue(value) {
  return value === true || value === "true";
}

function getPageNumbers(query, defaultLimit = 10) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit) || defaultLimit));

  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
}

function canManage(post, user) {
  return post.author.toString() === user.id || user.role === "admin";
}

async function findPostOrFail(id) {
  const post = await Post.findById(id);

  if (!post) {
    throw new HttpError(404, "Blog not found");
  }

  return post;
}

async function validatePostData({ title, content, category }) {
  if (!title || !title.trim() || !content || !content.trim()) {
    throw new HttpError(400, "Title and content are required");
  }

  if (title.trim().length > 150) {
    throw new HttpError(400, "Title must be 150 characters or less");
  }

  if (!category || !category.trim()) {
    throw new HttpError(400, "Please select a category");
  }

  const categoryExists = await Category.exists({
    name: category.trim()
  });

  if (!categoryExists) {
    throw new HttpError(400, "This category does not exist");
  }
}

async function saveTags(tagNames) {
  for (const name of tagNames) {
    await Tag.updateOne(
      { slug: makeSlug(name) },
      {
        $setOnInsert: {
          name,
          slug: makeSlug(name)
        }
      },
      { upsert: true }
    );
  }
}

function getPublishing(body, current = null) {
  const status = STATUSES.includes(body.status)
    ? body.status
    : current?.status || "published";

  if (status === "scheduled") {
    const dateText = body.scheduledAt || body.publishAt;

    if (!dateText && current?.status === "scheduled") {
      return {
        status,
        publishAt: current.publishAt
      };
    }

    const date = new Date(dateText);

    if (isNaN(date.getTime()) || date <= new Date()) {
      throw new HttpError(400, "Scheduled time must be in the future");
    }

    return {
      status,
      publishAt: date
    };
  }

  if (status === "published" && current?.status !== "published") {
    return {
      status,
      publishAt: new Date()
    };
  }

  return {
    status,
    publishAt: current?.publishAt || new Date()
  };
}

async function getCategoryName(value) {
  const category = await Category.findOne({
    $or: [
      { slug: value },
      { name: value }
    ]
  });

  return category ? category.name : value;
}

async function getTagName(value) {
  const tag = await Tag.findOne({
    $or: [
      { slug: value },
      { name: value }
    ]
  });

  return tag ? tag.name : value;
}

async function getPosts(req, res) {
  const { page, limit, skip } = getPageNumbers(req.query);
  const filter = liveFilter();

  if (req.query.search) {
    const text = escapeRegex(req.query.search);

    filter.$or = [
      { title: { $regex: text, $options: "i" } },
      { excerpt: { $regex: text, $options: "i" } },
      { content: { $regex: text, $options: "i" } }
    ];
  }

  if (req.query.category) {
    filter.category = await getCategoryName(req.query.category);
  }

  if (req.query.tag) {
    const tagName = await getTagName(req.query.tag);

    filter.tags = {
      $regex: `^${escapeRegex(tagName)}$`,
      $options: "i"
    };
  }

  const [blogs, total] = await Promise.all([
    Post.find(filter)
      .select("-content")
      .populate("author", AUTHOR_FIELDS)
      .sort({ publishAt: -1 })
      .skip(skip)
      .limit(limit),

    Post.countDocuments(filter)
  ]);

  res.json({
    blogs,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalBlogs: total
  });
}

async function getTrendingPosts(req, res) {
  const limit = Math.min(
    20,
    Math.max(1, parseInt(req.query.limit) || 5)
  );

  const blogs = await Post.find(liveFilter())
    .select("-content")
    .populate("author", AUTHOR_FIELDS)
    .sort({ views: -1, publishAt: -1 })
    .limit(limit);

  res.json(blogs);
}

async function getFeaturedPosts(req, res) {
  const limit = Math.min(
    20,
    Math.max(1, parseInt(req.query.limit) || 5)
  );

  const blogs = await Post.find({
    ...liveFilter(),
    isFeatured: true
  })
    .select("-content")
    .populate("author", AUTHOR_FIELDS)
    .sort({ publishAt: -1 })
    .limit(limit);

  res.json(blogs);
}

async function getPostBySlug(req, res) {
  const { slug } = req.params;

  const filter = /^[a-f\d]{24}$/i.test(slug)
    ? { _id: slug }
    : { slug };

  const blog = await Post.findOne({
    ...liveFilter(),
    ...filter
  }).populate("author", AUTHOR_FIELDS);

  if (!blog) {
    throw new HttpError(404, "Blog not found");
  }

  res.json(blog);
}

async function recordView(req, res) {
  const blog = await Post.findOneAndUpdate(
    {
      ...liveFilter(),
      _id: req.params.id
    },
    {
      $inc: { views: 1 }
    },
    {
      returnDocument: "after"
    }
  );

  if (!blog) {
    throw new HttpError(404, "Blog not found");
  }

  res.json({
    views: blog.views
  });
}

async function getRelatedPosts(req, res) {
  const current = await findPostOrFail(req.params.id);

  const blogs = await Post.find({
    ...liveFilter(),
    _id: { $ne: current._id },
    $or: [
      { category: current.category },
      { tags: { $in: current.tags } }
    ]
  })
    .select("-content")
    .populate("author", AUTHOR_FIELDS)
    .sort({ publishAt: -1 })
    .limit(3);

  res.json(blogs);
}

async function getAdjacentPosts(req, res) {
  const current = await findPostOrFail(req.params.id);
  const fields = "title slug image publishAt";

  const [previous, next] = await Promise.all([
    Post.findOne({
      ...liveFilter(),
      publishAt: { $lt: current.publishAt }
    })
      .select(fields)
      .sort({ publishAt: -1 }),

    Post.findOne({
      status: "published",
      publishAt: {
        $gt: current.publishAt,
        $lte: new Date()
      }
    })
      .select(fields)
      .sort({ publishAt: 1 })
  ]);

  res.json({
    previous,
    next
  });
}

async function getManagePosts(req, res) {
  const { page, limit, skip } = getPageNumbers(req.query);

  const ownerFilter = req.user.role === "admin"
    ? {}
    : { author: req.user.id };

  const filter = { ...ownerFilter };

  if (STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  if (isTrue(req.query.featured)) {
    filter.isFeatured = true;
  }

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.search) {
    filter.title = {
      $regex: escapeRegex(req.query.search),
      $options: "i"
    };
  }

  const [
    posts,
    total,
    published,
    drafts,
    scheduled,
    featured
  ] = await Promise.all([
    Post.find(filter)
      .select("-content")
      .populate("author", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Post.countDocuments(filter),

    Post.countDocuments({
      ...ownerFilter,
      status: "published"
    }),

    Post.countDocuments({
      ...ownerFilter,
      status: "draft"
    }),

    Post.countDocuments({
      ...ownerFilter,
      status: "scheduled"
    }),

    Post.countDocuments({
      ...ownerFilter,
      isFeatured: true
    })
  ]);

  res.json({
    posts,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalPosts: total,
    counts: {
      all: published + drafts + scheduled,
      published,
      drafts,
      scheduled,
      featured
    }
  });
}

async function getPostForEdit(req, res) {
  const post = await findPostOrFail(req.params.id);

  if (!canManage(post, req.user)) {
    throw new HttpError(403, "You cannot edit this blog");
  }

  res.json(post);
}

async function createPost(req, res) {
  const newImage = req.file?.filename;

  try {
    await validatePostData(req.body);

    const tags = parseTags(req.body.tags);
    const publishing = getPublishing(req.body);

    const post = await Post.create({
      title: req.body.title.trim(),
      slug: await makeUniqueSlug(req.body.slug || req.body.title),
      content: req.body.content,
      excerpt: req.body.excerpt || "",
      category: req.body.category.trim(),
      tags,
      image: newImage || "",
      author: req.user.id,
      seoTitle: req.body.seoTitle || "",
      metaDescription: req.body.metaDescription || "",
      isFeatured: req.user.role === "admin" && isTrue(req.body.isFeatured),
      ...publishing
    });

    await saveTags(tags);

    res.status(201).json(post);
  } catch (error) {
    removeImage(newImage);
    throw error;
  }
}

async function updatePost(req, res) {
  const newImage = req.file?.filename;

  try {
    const post = await findPostOrFail(req.params.id);

    if (!canManage(post, req.user)) {
      throw new HttpError(403, "You cannot edit this blog");
    }

    const body = req.body;
    const oldImage = post.image;

    await validatePostData({
      title: body.title ?? post.title,
      content: body.content ?? post.content,
      category: body.category ?? post.category
    });

    const publishing = getPublishing(body, post);

    if (body.title !== undefined) {
      post.title = body.title.trim();
    }

    if (body.content !== undefined) {
      post.content = body.content;
    }

    if (body.category !== undefined) {
      post.category = body.category.trim();
    }

    if (body.excerpt !== undefined) {
      post.excerpt = body.excerpt;
    }

    if (body.seoTitle !== undefined) {
      post.seoTitle = body.seoTitle;
    }

    if (body.metaDescription !== undefined) {
      post.metaDescription = body.metaDescription;
    }

    if (body.tags !== undefined) {
      post.tags = parseTags(body.tags);
    }

    post.status = publishing.status;
    post.publishAt = publishing.publishAt;

    if (req.user.role === "admin" && body.isFeatured !== undefined) {
      post.isFeatured = isTrue(body.isFeatured);
    }

    if (body.slug && body.slug !== post.slug) {
      post.slug = await makeUniqueSlug(body.slug, post._id);
    } else if (!post.slug) {
      post.slug = await makeUniqueSlug(post.title, post._id);
    }

    if (newImage) {
      post.image = newImage;
    }

    await post.save();
    await saveTags(post.tags);

    if (newImage) {
      removeImage(oldImage);
    }

    res.json(post);
  } catch (error) {
    removeImage(newImage);
    throw error;
  }
}

async function deletePost(req, res) {
  const post = await findPostOrFail(req.params.id);

  if (!canManage(post, req.user)) {
    throw new HttpError(403, "You cannot delete this blog");
  }

  await post.deleteOne();
  removeImage(post.image);

  res.json({
    message: "Blog deleted"
  });
}

function uploadContentImage(req, res) {
  if (!req.file) {
    throw new HttpError(400, "Please select an image");
  }

  const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

  res.status(201).json({ url });
}

module.exports = {
  getPosts,
  getTrendingPosts,
  getFeaturedPosts,
  getPostBySlug,
  recordView,
  getRelatedPosts,
  getAdjacentPosts,
  getManagePosts,
  getPostForEdit,
  createPost,
  updatePost,
  deletePost,
  uploadContentImage
};
