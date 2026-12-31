const router = require("express").Router();
const auth = require("../services/auth");
const rules = require("../validators");
router.post("/register", rules.register, async (req, res) =>
  res.status(201).json(await auth.register(req.body)),
);
router.post("/login", rules.credentials, async (req, res) =>
  res.json(await auth.login(req.body)),
);
router.get("/me", require("../middleware/auth"), (req, res) =>
  res.json(req.user),
);
module.exports = router;
