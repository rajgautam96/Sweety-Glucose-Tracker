require("dotenv").config({ quiet: true });
const database = process.env.TEST_DB_NAME || "sweety_test";
if (database !== "sweety_test" || database === process.env.DB_NAME)
  throw Error("Use a separate sweety_test database");
process.env.DB_NAME = database;
process.env.JWT_SECRET = require("crypto").randomBytes(32).toString("hex");
const db = require("../src/config/db");
beforeAll(async () => {
  const result = await db.query("SELECT current_database() AS name");
  if (result.rows[0].name !== database) throw Error("Wrong test database");
  await db.query(require("fs").readFileSync("../database/schema.sql", "utf8"));
});
afterAll(() => db.end());
const api = require("supertest")(require("../src/app"));
function account() {
  return {
    name: "Test",
    email: require("crypto").randomUUID() + "@example.com",
    password: "Example-test-42",
  };
}
async function signup() {
  const { body } = await api
    .post("/api/auth/register")
    .send(account())
    .expect(201);
  return { Authorization: "Bearer " + body.token };
}
module.exports = { api, account, signup };
