const app = require("../app");
const { PASSWORD, startDatabase, stopDatabase, clearData, createUser, call, loginAs } = require("./helpers");

beforeAll(startDatabase);
afterAll(stopDatabase);
beforeEach(clearData);

describe("Register", () => {
  it("creates a normal reader account", async () => {
    const response = await call(app, "post", "/api/auth/register").send({
      name: "Asha",
      email: "asha@test.com",
      password: PASSWORD
    });

    expect(response.status).toBe(201);

    const login = await call(app, "post", "/api/auth/login").send({ email: "asha@test.com", password: PASSWORD });
    expect(login.body.user.role).toBe("user");
  });

  it("does not allow choosing the admin role", async () => {
    await call(app, "post", "/api/auth/register").send({
      name: "Sneaky",
      email: "sneaky@test.com",
      password: PASSWORD,
      role: "admin"
    });

    const login = await call(app, "post", "/api/auth/login").send({ email: "sneaky@test.com", password: PASSWORD });
    expect(login.body.user.role).toBe("user");
  });

  it("rejects a wrong email, a short password and a used email", async () => {
    const badEmail = await call(app, "post", "/api/auth/register").send({ name: "A", email: "nope", password: PASSWORD });
    const shortPassword = await call(app, "post", "/api/auth/register").send({ name: "A", email: "a@test.com", password: "123" });

    await createUser("user", "taken");
    const usedEmail = await call(app, "post", "/api/auth/register").send({ name: "B", email: "taken@test.com", password: PASSWORD });

    expect(badEmail.status).toBe(400);
    expect(shortPassword.status).toBe(400);
    expect(usedEmail.status).toBe(400);
  });
});

describe("Login", () => {
  it("sets an httpOnly cookie and does not send the token in the body", async () => {
    const user = await createUser("editor");
    const response = await call(app, "post", "/api/auth/login").send({ email: user.email, password: PASSWORD });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeUndefined();
    expect(response.body.user.password).toBeUndefined();
    expect(response.headers["set-cookie"][0]).toMatch(/HttpOnly/i);
  });

  it("rejects a wrong password with the same message as a wrong email", async () => {
    const user = await createUser("editor");
    const wrongPassword = await call(app, "post", "/api/auth/login").send({ email: user.email, password: "wrong" });
    const wrongEmail = await call(app, "post", "/api/auth/login").send({ email: "none@test.com", password: PASSWORD });

    expect(wrongPassword.status).toBe(400);
    expect(wrongPassword.body.message).toBe(wrongEmail.body.message);
  });

  it("logout clears the cookie", async () => {
    const response = await call(app, "post", "/api/auth/logout");

    expect(response.status).toBe(200);
    expect(response.headers["set-cookie"][0]).toMatch(/token=;/);
  });
});

describe("Profile and tokens", () => {
  it("needs a login", async () => {
    const response = await call(app, "get", "/api/auth/profile");
    expect(response.status).toBe(401);
  });

  it("returns the profile and lets the user change name and bio", async () => {
    const user = await createUser("editor");
    const cookie = await loginAs(app, user);

    const update = await call(app, "put", "/api/auth/profile", cookie).send({ name: "New Name", bio: "I write about code" });
    expect(update.status).toBe(200);

    const profile = await call(app, "get", "/api/auth/profile", cookie);
    expect(profile.body.name).toBe("New Name");
    expect(profile.body.bio).toBe("I write about code");
  });

  it("rejects a fake token", async () => {
    const response = await call(app, "get", "/api/auth/profile").set("Authorization", "Bearer fake.token.value");
    expect(response.status).toBe(401);
  });

  it("stops working when the account is deleted", async () => {
    const user = await createUser("editor");
    const cookie = await loginAs(app, user);

    await user.deleteOne();

    const response = await call(app, "get", "/api/auth/profile", cookie);
    expect(response.status).toBe(401);
  });

  it("blocks a cookie request that has no X-Requested-With header (CSRF)", async () => {
    const user = await createUser("editor");
    const cookie = await loginAs(app, user);

    const response = await call(app, "put", "/api/auth/profile").set("Cookie", cookie).send({ name: "Hacked" });
    expect(response.status).toBe(403);
  });
});
