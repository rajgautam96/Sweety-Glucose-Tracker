const { body, validationResult } = require("express-validator");
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ message: errors.array()[0].msg });
  next();
}
const credentials = [
  body("email")
    .isString()
    .trim()
    .isEmail()
    .isLength({ max: 255 })
    .toLowerCase()
    .withMessage("Enter a valid email."),
  body("password")
    .custom(
      (v) =>
        typeof v === "string" &&
        v.trim().length >= 8 &&
        Buffer.byteLength(v) <= 72 &&
        !v.includes("\0"),
    )
    .withMessage("Use at least 8 characters and at most 72 bytes."),
  validate,
];
const register = [
  body("name")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Enter your full name."),
  ...credentials,
];
module.exports = { credentials, register, validate };
