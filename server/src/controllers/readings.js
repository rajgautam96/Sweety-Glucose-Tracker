const readings = require("../repositories/readings");
const { fail } = require("../utils/errors");
function found(row) {
  if (!row) fail(404, "Reading not found.");
  return row;
}
exports.list = async (req, res) =>
  res.json(await readings.list(req.user.id, req.query));
exports.create = async (req, res) =>
  res.status(201).json(await readings.create(req.user.id, req.body));
exports.get = async (req, res) =>
  res.json(found(await readings.get(req.user.id, req.params.id)));
exports.update = async (req, res) =>
  res.json(found(await readings.update(req.user.id, req.params.id, req.body)));
exports.remove = async (req, res) => {
  found(await readings.remove(req.user.id, req.params.id));
  res.sendStatus(204);
};
