const { body, param, query } = require("express-validator");
const { validate } = require("./index");
const date = (field) =>
  field
    .isString()
    .bail()
    .matches(/^[1-9]\d{3}-\d\d-\d\d$/)
    .isISO8601({ strict: true })
    .withMessage("Enter a valid date.");
const slots = [
  "MORNING_FASTING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];
exports.reading = [
  date(body("date"))
    .custom((v) => v <= new Date().toISOString().slice(0, 10))
    .withMessage("Future readings are not allowed."),
  body("slot")
    .custom((v) => slots.includes(v))
    .withMessage("Choose a time slot."),
  body("value")
    .notEmpty()
    .withMessage("Please enter a glucose value.")
    .bail()
    .custom((v) => Number.isInteger(v) && v >= 40 && v <= 600)
    .withMessage("Enter a whole number between 40 and 600 mg/dL."),
  validate,
];
exports.id = [param("id").isInt({ min: 1, max: 2147483647 }), validate];
exports.list = [
  date(query("date").optional()),
  query("limit")
    .optional()
    .isString()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100."),
  query("page").optional().isString().isInt({ min: 1, max: 100000000 }),
  validate,
];
exports.report = [date(query("date")), validate];
