const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: "BlogSpace", trim: true },
    tagline: { type: String, default: "Stories, ideas and knowledge", trim: true },
    defaultMetaDescription: {
      type: String,
      default: "Read articles on technology, education, lifestyle, travel, food, health and more.",
      trim: true,
      maxlength: 170
    },

    aboutContent: { type: String, default: "", trim: true, maxlength: 3000 },

    companyName: { type: String, default: "BlogSpace", trim: true },
    aboutText: { type: String, default: "Share your thoughts and ideas with the world.", trim: true },
    address: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },

    facebookUrl: { type: String, default: "", trim: true },
    twitterUrl: { type: String, default: "", trim: true },
    instagramUrl: { type: String, default: "", trim: true },
    linkedinUrl: { type: String, default: "", trim: true },
    youtubeUrl: { type: String, default: "", trim: true },

    googleAnalyticsId: { type: String, default: "", trim: true },
    searchConsoleCode: { type: String, default: "", trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Setting", settingSchema);
