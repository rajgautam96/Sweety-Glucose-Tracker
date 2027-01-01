const db = require("../config/db");
const fields =
  "id,user_id,reading_date::text AS date,time_slot AS slot,glucose_value AS value,created_at,updated_at";
const one = async (sql, args) => (await db.query(sql, args)).rows[0];
exports.create = (user, { date, slot, value }) =>
  one(
    `INSERT INTO readings(user_id,reading_date,time_slot,glucose_value) VALUES($1,$2,$3,$4) RETURNING ${fields}`,
    [user, date, slot, value],
  );
exports.update = (user, id, { date, slot, value }) =>
  one(
    `UPDATE readings SET reading_date=$3,time_slot=$4,glucose_value=$5,updated_at=now() WHERE user_id=$1 AND id=$2 RETURNING ${fields}`,
    [user, id, date, slot, value],
  );
exports.get = (user, id) =>
  one(`SELECT ${fields} FROM readings WHERE user_id=$1 AND id=$2`, [user, id]);
exports.remove = (user, id) =>
  one("DELETE FROM readings WHERE user_id=$1 AND id=$2 RETURNING id", [
    user,
    id,
  ]);
exports.list = async (user, { date, page = 1, limit = 8 }) => {
  limit = Number(limit);
  const filter =
    "FROM readings WHERE user_id=$1 AND ($2::date IS NULL OR reading_date=$2)";
  const { total } = await one("SELECT count(*)::int AS total " + filter, [
    user,
    date,
  ]);
  const { rows } = await db.query(
    `SELECT ${fields} ${filter} ORDER BY reading_date DESC,id DESC LIMIT $3 OFFSET $4`,
    [user, date, limit, (page - 1) * limit],
  );
  return { rows, total, page: Number(page), pages: Math.ceil(total / limit) };
};
exports.range = async (user, start, end) =>
  (
    await db.query(
      `SELECT ${fields} FROM readings WHERE user_id=$1 AND reading_date BETWEEN $2 AND $3 ORDER BY reading_date,CASE time_slot WHEN 'MORNING_FASTING' THEN 1 WHEN 'AFTER_BREAKFAST' THEN 2 WHEN 'AFTER_LUNCH' THEN 3 ELSE 4 END`,
      [user, start, end],
    )
  ).rows;
