const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const sharp = require("sharp");

const UPLOAD_FOLDER = path.join(__dirname, "..", "uploads");

function looksLikeImage(buffer) {
  if (!buffer || buffer.length < 12) return false;

  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = buffer.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const isGif = buffer.slice(0, 4).toString("ascii") === "GIF8";
  const isWebp =
    buffer.slice(0, 4).toString("ascii") === "RIFF" &&
    buffer.slice(8, 12).toString("ascii") === "WEBP";

  return isJpeg || isPng || isGif || isWebp;
}

function makeFileName() {
  return `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.webp`;
}

async function saveAsWebp(buffer, { width = 1600, square = false } = {}) {
  fs.mkdirSync(UPLOAD_FOLDER, { recursive: true });

  const fileName = makeFileName();
  let image = sharp(buffer).rotate();

  if (square) {
    image = image.resize(width, width, { fit: "cover" });
  } else {
    image = image.resize({ width, withoutEnlargement: true });
  }

  await image.webp({ quality: 80 }).toFile(path.join(UPLOAD_FOLDER, fileName));

  return fileName;
}

function removeImage(fileName) {
  if (!fileName) return;

  const filePath = path.join(UPLOAD_FOLDER, path.basename(fileName));

  fs.unlink(filePath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.log("Could not remove image:", error.message);
    }
  });
}

module.exports = { looksLikeImage, saveAsWebp, removeImage };
