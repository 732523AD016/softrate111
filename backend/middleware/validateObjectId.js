const HttpError = require("../utils/httpError");

function validateObjectId(req, res, next, id) {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new HttpError(400, "Invalid id");
  }
  next();
}

module.exports = validateObjectId;
