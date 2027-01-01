require("dotenv").config({ quiet: true });
if (process.env.DB_NAME === "sweety_test")
  throw Error("Use a separate test database");
process.env.DB_NAME = "sweety_test";
process.env.JWT_SECRET = require("crypto").randomBytes(32).toString("hex");
const app = require("../src/app");
const pool = require("../src/config/db");
const { chromium } = require("playwright-core");
const server = app.listen(0, "127.0.0.1", async () => {
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => console.error(e.message));
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const link = (name) => p.getByRole("link", { name, exact: true }).click();
    const fill = (name, value) =>
      p.locator('[name="' + name + '"]').fill(value);
    const url = "http://127.0.0.1:" + server.address().port;
    await p.goto(url + "/register");
    await fill("name", "Test User");
    const email = Date.now() + "@example.com";
    await fill("email", email);
    await fill("password", "Sample-123456");
    await fill("confirm", "Sample-123456");
    await click("Create account");
    await click("+ Add reading");
    await fill("value", "110");
    await click("Save reading");
    await click("Edit");
    await fill("value", "123");
    await click("Save changes");
    await p.getByRole("cell", { name: "123" }).waitFor();
    await link("Reports");
    await Promise.all([
      p.waitForResponse((r) => r.url().includes("/reports/range") && r.ok()),
      p.getByLabel("Report period").selectOption("range"),
    ]);
    const download = p.waitForEvent("download");
    await click("Download CSV");
    const file = await download;
    if (
      !require("fs")
        .readFileSync(await file.path(), "utf8")
        .includes(",123")
    )
      throw Error("CSV");
    if (await p.evaluate(() => document.body.scrollWidth > 390))
      throw Error("mobile overflow");
    await click("Log out");
    await fill("email", email);
    await fill("password", "Sample-123456");
    await click("Sign in");
    await link("Glucose readings");
    p.on("dialog", (d) => d.accept());
    await click("Delete");
    await p.getByText(/No readings recorded/).waitFor();
    console.log("Browser flow passed");
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  } finally {
    await browser?.close();
    server.close();
    await pool.end();
  }
});
