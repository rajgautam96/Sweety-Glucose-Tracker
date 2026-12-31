const jwt = require("jsonwebtoken");
const users = require("../repositories/users");
const { fail } = require("../utils/errors");
module.exports = async (req, res, next) => {
  let id;
  try {
    const token = req.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    id = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    }).id;
  } catch {
    fail(401, "Please sign in again.");
  }
  req.user = await users.byId(id);
  if (!req.user) fail(401, "Please sign in again.");
  next();
};
