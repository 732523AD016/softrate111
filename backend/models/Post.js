const mongoose = require("mongoose");
const { getReadingTime, makeExcerpt } = require("../utils/postHelpers");

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, unique: true, sparse: true },
    content: { type: String, required: true },
    excerpt: { type: String, default: "", trim: true, maxlength: 300 },
    category: { type: String, required: true, trim: true },
    tags: [{ type: String, trim: true }],
    image: { type: String, default: "" },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    seoTitle: { type: String, default: "", trim: true, maxlength: 70 },
    metaDescription: { type: String, default: "", trim: true, maxlength: 170 },

    status: {
      type: String,
      enum: ["draft", "published", "scheduled"],
      default: "published"
    },
    publishAt: { type: Date, default: Date.now },
    isFeatured: { type: Boolean, default: false },

    views: { type: Number, default: 0 },
    readingTime: { type: Number, default: 1 }
  },
  { timestamps: true }
);

postSchema.index({ status: 1, publishAt: -1 });
postSchema.index({ views: -1 });
postSchema.index({ category: 1 });
postSchema.index({ tags: 1 });

postSchema.pre("validate", function () {
  this.readingTime = getReadingTime(this.content);

  if (!this.excerpt) {
    this.excerpt = makeExcerpt(this.content);
  }
});

module.exports = mongoose.model("Post", postSchema);
