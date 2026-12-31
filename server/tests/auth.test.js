const { api, account } = require("./setup");
test("registration, normalization, duplicates and login", async () => {
  const user = account();
  const { body } = await api
    .post("/api/auth/register")
    .send({ ...user, email: user.email.toUpperCase() })
    .expect(201);
  expect(body.user).toEqual({
    name: user.name,
    email: user.email,
    id: expect.any(Number),
  });
  await api.post("/api/auth/register").send(user).expect(409);
  const login = await api.post("/api/auth/login").send(user).expect(200);
  await api
    .get("/api/auth/me")
    .set("Authorization", "Bearer " + login.body.token)
    .expect(200, body.user);
  await api
    .post("/api/auth/login")
    .send({ ...user, password: "wrong-pass" })
    .expect(401);
});
test("invalid credentials and tokens", async () => {
  for (const field of ["email", "name", "password"])
    await api
      .post("/api/auth/register")
      .send({ ...account(), [field]: "" })
      .expect(422);
  for (const token of [
    "",
    "Bearer bad",
    "Bearer " +
      require("jsonwebtoken").sign({ id: 1 }, process.env.JWT_SECRET, {
        expiresIn: -1,
      }),
  ])
    await api.get("/api/auth/me").set("Authorization", token).expect(401);
});
