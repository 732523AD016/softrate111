const app = require("../app");
const Post = require("../models/Post");
const { defaultCategories } = require("../config/seedCategories");
const { startDatabase, stopDatabase, clearData, createUser, createLivePost, call, loginAs } = require("./helpers");

let editor, reader, editorCookie, readerCookie;

beforeAll(startDatabase);
afterAll(stopDatabase);

beforeEach(async () => {
  await clearData();

  editor = await createUser("editor");
  reader = await createUser("user");
  editorCookie = await loginAs(app, editor);
  readerCookie = await loginAs(app, reader);
});

describe("Categories", () => {
  it("starts with the 7 categories from the requirement document", async () => {
    const response = await call(app, "get", "/api/categories");
    const names = response.body.map((category) => category.name);

    expect(names).toHaveLength(7);
    expect(names).toEqual(expect.arrayContaining(defaultCategories));
  });

  it("an editor can add, rename and delete a category, a reader cannot", async () => {
    expect((await call(app, "post", "/api/categories", readerCookie).send({ name: "Gadgets" })).status).toBe(403);

    const added = await call(app, "post", "/api/categories", editorCookie).send({ name: "Gadgets & Gear" });
    expect(added.status).toBe(201);
    expect(added.body.slug).toBe("gadgets-and-gear");

    const renamed = await call(app, "put", `/api/categories/${added.body._id}`, editorCookie).send({ name: "Gadgets" });
    expect(renamed.body.slug).toBe("gadgets");

    const deleted = await call(app, "delete", `/api/categories/${added.body._id}`, editorCookie);
    expect(deleted.status).toBe(200);
  });

  it("rejects a duplicate category", async () => {
    const response = await call(app, "post", "/api/categories", editorCookie).send({ name: "cybersecurity" });
    expect(response.status).toBe(400);
  });

  it("renaming a category renames it inside the posts", async () => {
    const created = await call(app, "post", "/api/categories", editorCookie).send({ name: "Old Name" });
    await createLivePost(editor, { category: "Old Name" });

    await call(app, "put", `/api/categories/${created.body._id}`, editorCookie).send({ name: "New Name" });

    expect(await Post.countDocuments({ category: "New Name" })).toBe(1);
  });

  it("cannot delete a category that posts still use", async () => {
    const created = await call(app, "post", "/api/categories", editorCookie).send({ name: "Busy" });
    await createLivePost(editor, { category: "Busy" });

    const response = await call(app, "delete", `/api/categories/${created.body._id}`, editorCookie);
    expect(response.status).toBe(400);
  });
});

describe("Tags", () => {
  it("add, rename (inside posts too) and delete", async () => {
    const added = await call(app, "post", "/api/tags", editorCookie).send({ name: "Gemini" });
    expect(added.status).toBe(201);

    await createLivePost(editor, { tags: ["Gemini"] });

    await call(app, "put", `/api/tags/${added.body._id}`, editorCookie).send({ name: "Gemini AI" });
    expect((await Post.findOne().lean()).tags).toEqual(["Gemini AI"]);

    await call(app, "delete", `/api/tags/${added.body._id}`, editorCookie);
    expect((await Post.findOne().lean()).tags).toEqual([]);
  });

  it("a reader cannot manage tags", async () => {
    const response = await call(app, "post", "/api/tags", readerCookie).send({ name: "Nope" });
    expect(response.status).toBe(403);
  });
});
