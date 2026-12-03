const app = require("../app");
const Message = require("../models/Message");
const { startDatabase, stopDatabase, clearData, createUser, createLivePost, call, loginAs } = require("./helpers");

let admin, editor, adminCookie, editorCookie;

beforeAll(startDatabase);
afterAll(stopDatabase);

beforeEach(async () => {
  await clearData();

  admin = await createUser("admin");
  editor = await createUser("editor");
  adminCookie = await loginAs(app, admin);
  editorCookie = await loginAs(app, editor);
});

const validMessage = { name: "Visitor", email: "visitor@test.com", subject: "Hello", message: "I like your blog a lot." };

describe("Contact page", () => {
  it("saves a valid message", async () => {
    const response = await call(app, "post", "/api/contact").send(validMessage);

    expect(response.status).toBe(201);
    expect(await Message.countDocuments()).toBe(1);
  });

  it("rejects missing fields, a bad email and a very short message", async () => {
    expect((await call(app, "post", "/api/contact").send({ ...validMessage, name: "" })).status).toBe(400);
    expect((await call(app, "post", "/api/contact").send({ ...validMessage, email: "bad" })).status).toBe(400);
    expect((await call(app, "post", "/api/contact").send({ ...validMessage, message: "Hi" })).status).toBe(400);
  });

  it("ignores spam bots that fill the hidden field", async () => {
    const response = await call(app, "post", "/api/contact").send({ ...validMessage, website: "http://spam.com" });

    expect(response.status).toBe(201);
    expect(await Message.countDocuments()).toBe(0);
  });

  it("only an admin can read, mark and delete messages", async () => {
    await call(app, "post", "/api/contact").send(validMessage);

    expect((await call(app, "get", "/api/admin/messages", editorCookie)).status).toBe(403);

    const list = await call(app, "get", "/api/admin/messages", adminCookie);
    expect(list.body).toHaveLength(1);

    const id = list.body[0]._id;
    expect((await call(app, "patch", `/api/admin/messages/${id}/read`, adminCookie)).body.isRead).toBe(true);
    expect((await call(app, "delete", `/api/admin/messages/${id}`, adminCookie)).status).toBe(200);
  });
});

describe("SEO files", () => {
  it("robots.txt blocks the admin area and points to the sitemap", async () => {
    const response = await call(app, "get", "/robots.txt");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Disallow: /admin");
    expect(response.text).toContain("Sitemap: http://localhost:5173/sitemap.xml");
  });

  it("sitemap lists published posts and pages, but not drafts", async () => {
    await createLivePost(editor, { slug: "live-post" });
    await createLivePost(editor, { slug: "draft-post", status: "draft" });

    const response = await call(app, "get", "/sitemap.xml");

    expect(response.headers["content-type"]).toMatch(/xml/);
    expect(response.text).toContain("http://localhost:5173/blog/live-post");
    expect(response.text).not.toContain("draft-post");
    expect(response.text).toContain("/about");
    expect(response.text).toContain("/category/cybersecurity");
  });

  it("the share page has Open Graph tags and escapes the title", async () => {
    await createLivePost(editor, { slug: "share-me", title: "Fish <b>& Chips</b>", metaDescription: "A tasty read" });

    const response = await call(app, "get", "/share/blog/share-me");

    expect(response.text).toContain('property="og:title"');
    expect(response.text).toContain("Fish &lt;b&gt;&amp; Chips&lt;/b&gt;");
    expect(response.text).not.toContain("<b>&");
    expect((await call(app, "get", "/share/blog/missing")).status).toBe(404);
  });
});

describe("Security headers and errors", () => {
  it("unknown routes give a JSON 404", async () => {
    const response = await call(app, "get", "/api/nothing-here");

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });

  it("sends helmet security headers", async () => {
    const response = await call(app, "get", "/");
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("refuses browser requests from other websites", async () => {
    const response = await call(app, "get", "/api/categories").set("Origin", "http://evil.example.com");
    expect(response.status).toBe(403);
  });

  it("accepts browser requests from the frontend", async () => {
    const response = await call(app, "get", "/api/categories").set("Origin", "http://localhost:5173");

    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
  });
});
