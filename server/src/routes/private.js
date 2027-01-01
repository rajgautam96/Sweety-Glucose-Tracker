const router = require("express").Router();
const rules = require("../validators/readings");
const controller = require("../controllers/readings");
const report = require("../services/report");
router.use(require("../middleware/auth"));
router
  .route("/readings")
  .get(rules.list, controller.list)
  .post(rules.reading, controller.create);
router
  .route("/readings/:id")
  .all(rules.id)
  .get(controller.get)
  .put(rules.reading, controller.update)
  .delete(controller.remove);
router.get("/reports/range", rules.range, async (req, res) =>
  res.json(await report(req.user.id, req.query.date, "range", req.query.start)),
);
for (const period of ["daily", "mtd", "monthly"])
  router.get("/reports/" + period, rules.report, async (req, res) =>
    res.json(await report(req.user.id, req.query.date, period)),
  );
module.exports = router;
