const User = require("../models/User");
const Message = require("../models/Message");
const { applyProfileChanges, publicUser } = require("./authController");
const Post = require("../models/Post");
const HttpError = require("../utils/httpError");
const { removeImage } = require("../utils/imageProcessor");

const ROLES = ["user", "editor", "admin"];

async function getDashboard(req, res) {
  const ownerFilter = req.user.role === "admin" ? {} : { author: req.user.id };

  const [totalPosts, publishedPosts, draftPosts, scheduledPosts, recentPosts] =
    await Promise.all([
      Post.countDocuments(ownerFilter),
      Post.countDocuments({ ...ownerFilter, status: "published" }),
      Post.countDocuments({ ...ownerFilter, status: "draft" }),
      Post.countDocuments({ ...ownerFilter, status: "scheduled" }),
      Post.find(ownerFilter)
        .select("title slug status createdAt author")
        .populate("author", "name")
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

  const dashboard = { totalPosts, publishedPosts, draftPosts, scheduledPosts, recentPosts };

  if (req.user.role === "admin") {
    dashboard.totalUsers = await User.countDocuments();
    dashboard.totalEditors = await User.countDocuments({ role: { $in: ["editor", "admin"] } });
    dashboard.unreadMessages = await Message.countDocuments({ isRead: false });
  }

  res.json(dashboard);
}

async function getUsers(req, res) {
  const users = await User.find().select("-password").sort({ createdAt: -1 });

  res.json(users);
}

async function changeUserRole(req, res) {
  const { role } = req.body;

  if (!ROLES.includes(role)) throw new HttpError(400, "Invalid role");

  if (req.params.id === req.user.id) {
    throw new HttpError(400, "You cannot change your own role");
  }

  const user = await User.findById(req.params.id);

  if (!user) throw new HttpError(404, "User not found");

  user.role = role;
  await user.save();

  res.json({ message: "Role updated", role: user.role });
}

async function deleteUser(req, res) {
  if (req.params.id === req.user.id) {
    throw new HttpError(400, "You cannot delete your own account");
  }

  const user = await User.findById(req.params.id);

  if (!user) throw new HttpError(404, "User not found");

  const hasPosts = await Post.exists({ author: user._id });

  if (hasPosts) {
    throw new HttpError(400, "This user has posts. Delete or reassign them first.");
  }

  await user.deleteOne();
  removeImage(user.photo);

  res.json({ message: "User deleted successfully" });
}

async function toggleFeatured(req, res) {
  const post = await Post.findById(req.params.id);

  if (!post) throw new HttpError(404, "Post not found");

  post.isFeatured = !post.isFeatured;
  await post.save();

  res.json({ isFeatured: post.isFeatured });
}


async function getAuthors(req, res) {
  const authors = await User.find({ role: { $in: ["editor", "admin"] } })
    .select("-password")
    .sort({ name: 1 });

  const counts = await Post.aggregate([{ $group: { _id: "$author", total: { $sum: 1 } } }]);
  const totals = Object.fromEntries(counts.map((item) => [String(item._id), item.total]));

  res.json(
    authors.map((author) => ({ ...publicUser(author), postCount: totals[String(author._id)] || 0 }))
  );
}

async function updateAuthor(req, res) {
  const newPhoto = req.file?.filename;

  try {
    const author = await User.findById(req.params.id);

    if (!author) throw new HttpError(404, "Author not found");

    await applyProfileChanges(author, req.body, newPhoto);

    res.json(publicUser(author));
  } catch (error) {
    removeImage(newPhoto);
    throw error;
  }
}


async function getMessages(req, res) {
  const messages = await Message.find().sort({ createdAt: -1 }).limit(200);

  res.json(messages);
}

async function markMessageRead(req, res) {
  const message = await Message.findByIdAndUpdate(
    req.params.id,
    { isRead: true },
    { returnDocument: "after" }
  );

  if (!message) throw new HttpError(404, "Message not found");

  res.json(message);
}

async function deleteMessage(req, res) {
  const message = await Message.findByIdAndDelete(req.params.id);

  if (!message) throw new HttpError(404, "Message not found");

  res.json({ message: "Message deleted" });
}

module.exports = {
  getDashboard,
  getUsers,
  changeUserRole,
  deleteUser,
  toggleFeatured,
  getAuthors,
  updateAuthor,
  getMessages,
  markMessageRead,
  deleteMessage
};
