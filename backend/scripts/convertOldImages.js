require("dotenv").config();

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const mongoose = require("mongoose");

const Post = require("../models/Post");
const User = require("../models/User");

const UPLOAD_FOLDER = path.join(__dirname, "..", "uploads");
const OLD_TYPES = [".jpg", ".jpeg", ".png", ".gif"];

async function convertFile(oldName) {
  const newName = path.parse(oldName).name + ".webp";

  await sharp(path.join(UPLOAD_FOLDER, oldName))
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(UPLOAD_FOLDER, newName));

  return newName;
}

async function updateDatabase(oldName, newName) {
  await Post.updateMany({ image: oldName }, { image: newName });
  await User.updateMany({ photo: oldName }, { photo: newName });

  const posts = await Post.find({ content: { $regex: oldName.replace(/\./g, "\\.") } });

  for (const post of posts) {
    post.content = post.content.split(`/uploads/${oldName}`).join(`/uploads/${newName}`);
    await post.save();
  }
}

async function convertOldImages() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const files = fs
      .readdirSync(UPLOAD_FOLDER)
      .filter((file) => OLD_TYPES.includes(path.extname(file).toLowerCase()));

    console.log(`${files.length} old image(s) found`);

    for (const oldName of files) {
      try {
        const newName = await convertFile(oldName);
        await updateDatabase(oldName, newName);

        fs.unlinkSync(path.join(UPLOAD_FOLDER, oldName));
        console.log(`${oldName} -> ${newName}`);
      } catch (error) {
        console.log(`Skipped ${oldName}: ${error.message}`);
      }
    }

    console.log("Done");
  } catch (error) {
    console.log("Conversion failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

convertOldImages();
