const multer = require("multer");
const HttpError = require("../utils/httpError");
const { looksLikeImage, saveAsWebp } = require("../utils/imageProcessor");

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(null, true);
    }
    cb(new HttpError(400, "Only JPG, PNG, WebP or GIF images are allowed"));
  }
});

function processImage(options) {
  return async function (req, res, next) {
    if (!req.file) return next();

    if (!looksLikeImage(req.file.buffer)) {
      return next(new HttpError(400, "The uploaded file is not a valid image"));
    }

    try {
      req.file.filename = await saveAsWebp(req.file.buffer, options);
      req.file.buffer = undefined;
      next();
    } catch (error) {
      next(new HttpError(400, "Could not process the image"));
    }
  };
}

function uploadImage(fieldName, options = {}) {
  return [multerUpload.single(fieldName), processImage(options)];
}

module.exports = uploadImage;
