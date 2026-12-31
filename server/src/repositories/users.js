const db = require("../config/db");
exports.create = async (name, email, hash) =>
  (
    await db.query(
      "INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email",
      [name, email, hash],
    )
  ).rows[0];
exports.byEmail = async (email) =>
  (
    await db.query(
      "SELECT id,name,email,password_hash FROM users WHERE email=$1",
      [email],
    )
  ).rows[0];
exports.byId = async (id) =>
  (await db.query("SELECT id,name,email FROM users WHERE id=$1", [id])).rows[0];
