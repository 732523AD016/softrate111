const HttpError = require("../utils/httpError");

function allowRoles(...roles) {
  return function (req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, "You do not have permission to do this");
    }
    next();
  };
}

const adminOnly = allowRoles("admin");
const staffOnly = allowRoles("admin", "editor");

module.exports = { allowRoles, adminOnly, staffOnly };
