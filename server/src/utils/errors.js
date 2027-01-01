function fail(status, message) {
  throw Object.assign(new Error(message), { status, public: true });
}
function handle(error, req, res, next) {
  if (error.public)
    return res.status(error.status).json({ message: error.message });
  if (error.constraint === "unique_daily_slot")
    return res
      .status(409)
      .json({
        message: "You already have a reading for this time slot on this date.",
      });
  if (error.code === "23505")
    return res.status(409).json({
      message: "Email already registered.",
    });
  if (error.status === 400)
    return res.status(400).json({ message: "Invalid request body." });
  res.status(500).json({ message: "Request failed. Please try again." });
}
module.exports = { fail, handle };
