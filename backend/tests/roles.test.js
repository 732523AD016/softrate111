const app = require("../app");
const { startDatabase, stopDatabase, clearData, createUser, createLivePost, call, loginAs } = require("./helpers");

let admin, editor, reader;
let adminCookie, editorCookie, readerCookie;

beforeAll(startDatabase);
afterAll(stopDatabase);

beforeEach(async () => {
  await clearData();

  admin = await createUser("admin");
  editor = await createUser("editor");
  reader = await createUser("user");

  adminCookie = await loginAs(app, admin);
  editorCookie = await loginAs(app, editor);
  readerCookie = await loginAs(app, reader);
});

describe("Who can open what", () => {
  it("dashboard: admin and editor yes, reader no", async () => {
    expect((await call(app, "get", "/api/admin/dashboard", adminCookie)).status).toBe(200);
    expect((await call(app, "get", "/api/admin/dashboard", editorCookie)).status).toBe(200);
    expect((await call(app, "get", "/api/admin/dashboard", readerCookie)).status).toBe(403);
    expect((await call(app, "get", "/api/admin/dashboard")).status).toBe(401);
  });

  it("an editor dashboard counts only their own posts", async () => {
    await createLivePost(editor);
    await createLivePost(admin);

    const response = await call(app, "get", "/api/admin/dashboard", editorCookie);
    expect(response.body.totalPosts).toBe(1);
  });

  it("user list and role change: admin only", async () => {
    expect((await call(app, "get", "/api/admin/users", adminCookie)).status).toBe(200);
    expect((await call(app, "get", "/api/admin/users", editorCookie)).status).toBe(403);

    const forbidden = await call(app, "patch", `/api/admin/users/${reader._id}/role`, editorCookie).send({ role: "admin" });
    expect(forbidden.status).toBe(403);
  });
});

describe("Changing roles", () => {
  it("admin can promote a reader to editor, and the new role works at once", async () => {
    const response = await call(app, "patch", `/api/admin/users/${reader._id}/role`, adminCookie).send({ role: "editor" });
    expect(response.status).toBe(200);

    const dashboard = await call(app, "get", "/api/admin/dashboard", readerCookie);
    expect(dashboard.status).toBe(200);
  });

  it("rejects an invalid role and changing your own role", async () => {
    const invalid = await call(app, "patch", `/api/admin/users/${reader._id}/role`, adminCookie).send({ role: "superuser" });
    const ownRole = await call(app, "patch", `/api/admin/users/${admin._id}/role`, adminCookie).send({ role: "user" });

    expect(invalid.status).toBe(400);
    expect(ownRole.status).toBe(400);
  });

  it("cannot delete yourself or a user who has posts", async () => {
    await createLivePost(editor);

    const self = await call(app, "delete", `/api/admin/users/${admin._id}`, adminCookie);
    const withPosts = await call(app, "delete", `/api/admin/users/${editor._id}`, adminCookie);

    expect(self.status).toBe(400);
    expect(withPosts.status).toBe(400);
  });
});

describe("Author management", () => {
  it("lists editors and admins with their post count", async () => {
    await createLivePost(editor);

    const response = await call(app, "get", "/api/admin/authors", adminCookie);
    const names = response.body.map((author) => author.name);

    expect(response.status).toBe(200);
    expect(names).toContain("editor");
    expect(names).not.toContain("user");
    expect(response.body.find((author) => author.name === "editor").postCount).toBe(1);
  });

  it("admin can edit another author's name and bio, an editor cannot", async () => {
    const edit = await call(app, "put", `/api/admin/authors/${editor._id}`, adminCookie).send({ name: "Senior Editor", bio: "Writes about AI" });
    expect(edit.status).toBe(200);
    expect(edit.body.name).toBe("Senior Editor");

    const blocked = await call(app, "put", `/api/admin/authors/${admin._id}`, editorCookie).send({ name: "Hacked" });
    expect(blocked.status).toBe(403);
  });
});

describe("Site settings", () => {
  it("anyone can read, only admin can change", async () => {
    expect((await call(app, "get", "/api/settings")).status).toBe(200);
    expect((await call(app, "put", "/api/settings", editorCookie).send({ siteName: "X" })).status).toBe(403);

    const saved = await call(app, "put", "/api/settings", adminCookie).send({ siteName: "My Blog", googleAnalyticsId: "G-ABC123" });
    expect(saved.status).toBe(200);
    expect(saved.body.siteName).toBe("My Blog");
  });

  it("rejects a wrong Google Analytics id and a wrong social link", async () => {
    const analytics = await call(app, "put", "/api/settings", adminCookie).send({ googleAnalyticsId: "UA-123" });
    const social = await call(app, "put", "/api/settings", adminCookie).send({ facebookUrl: "javascript:alert(1)" });

    expect(analytics.status).toBe(400);
    expect(social.status).toBe(400);
  });
});
