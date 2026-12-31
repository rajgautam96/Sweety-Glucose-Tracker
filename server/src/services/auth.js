const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const users = require("../repositories/users");
const { fail } = require("../utils/errors");
function session({ id, name, email }) {
  return {
    user: { id, name, email },
    token: jwt.sign({ id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }),
  };
}
exports.register = async ({ name, email, password }) =>
  session(await users.create(name, email, await bcrypt.hash(password, 12)));
exports.login = async ({ email, password }) => {
  const user = await users.byEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    fail(401, "Incorrect email or password.");
  return session(user);
};
