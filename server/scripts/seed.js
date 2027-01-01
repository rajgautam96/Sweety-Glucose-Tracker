require("dotenv").config({ quiet: true });
const bcrypt = require("bcrypt");
const db = require("../src/config/db");
const email = "demo@sweety.example";
const password = "SweetyDemo42!";
const slots = [
  "MORNING_FASTING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

async function seed() {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) ON CONFLICT(email) DO NOTHING",
      ["Demo Patient", email, await bcrypt.hash(password, 12)],
    );
    const {
      rows: [user],
    } = await client.query(
      "SELECT id,password_hash FROM users WHERE email=$1",
      [email],
    );
    if (!(await bcrypt.compare(password, user.password_hash)))
      throw Error("Demo email already belongs to another account.");
    const today = new Date();
    const first = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1),
    );
    for (
      let day = new Date(first);
      day <= today;
      day.setUTCDate(day.getUTCDate() + 1)
    ) {
      const date = day.toISOString().slice(0, 10);
      for (const [i, slot] of slots.entries()) {
        const value =
          [92, 135, 149, 126][i] +
          Math.round(12 * Math.sin(day.getUTCDate() * (i + 1) * 0.6));
        await client.query(
          "INSERT INTO readings(user_id,reading_date,time_slot,glucose_value) VALUES ($1,$2,$3,$4) ON CONFLICT ON CONSTRAINT unique_daily_slot DO NOTHING",
          [user.id, date, slot, value],
        );
      }
    }
    await client.query("COMMIT");
    console.log("Sample readings ready for " + email);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
