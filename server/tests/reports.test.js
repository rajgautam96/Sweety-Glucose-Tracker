const { api, signup } = require("./setup");
test("calendar ranges, rounded stats, isolation and empty values", async () => {
  const user = await signup();
  const report = async (period, date, headers = user) =>
    (
      await api
        .get("/api/reports/" + period + "?date=" + date)
        .set(headers)
        .expect(200)
    ).body;
  for (const [date, value, slot = "AFTER_LUNCH"] of [
    ["2023-12-31", 81],
    ["2024-01-01", 100],
    ["2024-01-15", 140],
    ["2024-01-15", 92, "MORNING_FASTING"],
    ["2024-01-16", 160],
    ["2024-02-29", 101],
  ])
    await api
      .post("/api/readings")
      .set(user)
      .send({ date, value, slot })
      .expect(201);
  expect(await report("daily", "2024-01-15")).toMatchObject({
    count: 2,
    highest: 140,
    lowest: 92,
    average: 116,
  });
  expect(await report("mtd", "2024-01-15")).toMatchObject({
    count: 3,
    average: 110.7,
    highest: 140,
    lowest: 92,
  });
  expect(await report("monthly", "2024-01-15")).toMatchObject({
    start: "2023-12-01",
    end: "2023-12-31",
    average: 81,
  });
  expect(await report("monthly", "2024-03-01")).toMatchObject({
    end: "2024-02-29",
    count: 1,
  });
  expect(await report("mtd", "2024-01-15", await signup())).toMatchObject({
    count: 0,
    highest: null,
    lowest: null,
    average: null,
    rows: [],
  });
});
test("custom reports include both endpoints and reject reversed or oversized intervals", async () => {
  const user = await signup();
  for (const date of ["2024-01-31", "2024-02-01", "2024-02-02"])
    await api
      .post("/api/readings")
      .set(user)
      .send({ date, slot: "AFTER_LUNCH", value: 120 })
      .expect(201);
  const range = (start, date) =>
    api.get("/api/reports/range").query({ start, date }).set(user);
  const { body } = await range("2024-01-31", "2024-02-01").expect(200);
  expect(body.count).toBe(2);
  await range("2024-02-02", "2024-02-01").expect(422);
  await range("2024-01-01", "2025-01-01").expect(422);
  await range("2024-01-01", "2024-12-31").expect(200);
});
