const { api, signup } = require("./setup");
let owner, other;
beforeAll(async () => {
  owner = await signup();
  other = await signup();
});
const url = "/api/readings";
const entry = { date: "2024-02-29", slot: "AFTER_LUNCH", value: 100 };
const create = (data) => api.post(url).set(owner).send(data);
test.each([
  { value: 39 },
  { value: 601 },
  { value: 40.5 },
  { value: null },
  { date: "2099-01-01" },
  { date: "2023-02-29" },
  { slot: "invalid" },
  { date: undefined },
  { slot: undefined },
  { value: undefined },
])("reject %j", (change) => create({ ...entry, ...change }).expect(422));
test("concurrent duplicates, ownership, edits and deletion", async () => {
  await api.get(url).expect(401);
  const results = await Promise.all([create(entry), create(entry)]);
  expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  const path = url + "/" + results.find((r) => r.status === 201).body.id;
  await create(entry).expect(409);
  await api.get(path).set(owner).expect(200);
  for (const method of ["get", "put", "delete"])
    await api[method](path).set(other).send(entry).expect(404);
  expect((await api.get(url).set(other)).body.total).toBe(0);
  const next = { ...entry, slot: "AFTER_DINNER", value: 600 };
  await create(next).expect(201);
  await api.put(path).set(owner).send(next).expect(409);
  expect(
    (
      await api
        .put(path)
        .set(owner)
        .send({ ...entry, value: 40 })
        .expect(200)
    ).body.value,
  ).toBe(40);
  await api.delete(path).set(owner).expect(204);
  await api.get(path).set(owner).expect(404);
  for (let i = 10; i < 19; i++)
    await create({ ...entry, date: "2024-02-" + i }).expect(201);
  expect((await api.get(url + "?page=2").set(owner)).body.rows).toHaveLength(2);
  expect(
    (await api.get(url + "?date=" + entry.date).set(owner)).body.total,
  ).toBe(1);
});
