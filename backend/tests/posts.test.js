const app = require("../app");
const Post = require("../models/Post");
const { publishDuePosts } = require("../config/scheduledPosts");
const { startDatabase, stopDatabase, clearData, createUser, createLivePost, call, loginAs } = require("./helpers");

let admin, editor, otherEditor, reader;
let adminCookie, editorCookie, otherCookie, readerCookie;

const newPost = (overrides = {}) => ({
  title: "My First Post",
  content: "<p>Hello readers, this is the first post.</p>",
  category: "Cybersecurity",
  status: "published",
  ...overrides
});

beforeAll(startDatabase);
afterAll(stopDatabase);

beforeEach(async () => {
  await clearData();

  admin = await createUser("admin");
  editor = await createUser("editor");
  otherEditor = await createUser("editor", "other");
  reader = await createUser("user");

  adminCookie = await loginAs(app, admin);
  editorCookie = await loginAs(app, editor);
  otherCookie = await loginAs(app, otherEditor);
  readerCookie = await loginAs(app, reader);
});

describe("Creating posts", () => {
  it("an editor can create a post with slug, reading time and excerpt", async () => {
    const response = await call(app, "post", "/api/blogs", editorCookie).send(newPost());

    expect(response.status).toBe(201);
    expect(response.body.slug).toBe("my-first-post");
    expect(response.body.readingTime).toBeGreaterThanOrEqual(1);
    expect(response.body.excerpt).toContain("Hello readers");
  });

  it("a logged-in reader can create a post, a visitor cannot", async () => {
    const created = await call(app, "post", "/api/blogs", readerCookie).send(newPost());

    expect(created.status).toBe(201);
    expect(created.body.author).toBe(reader._id.toString());
    expect((await call(app, "post", "/api/blogs").send(newPost())).status).toBe(401);
  });

  it("a reader can edit and delete their own post but not someone else's", async () => {
    const mine = await call(app, "post", "/api/blogs", readerCookie).send(newPost());
    const others = await createLivePost(editor);

    const myUrl = `/api/blogs/${mine.body._id}`;
    const otherUrl = `/api/blogs/${others._id}`;

    expect((await call(app, "put", myUrl, readerCookie).send({ title: "Changed" })).status).toBe(200);
    expect((await call(app, "put", otherUrl, readerCookie).send({ title: "Stolen" })).status).toBe(403);
    expect((await call(app, "delete", otherUrl, readerCookie)).status).toBe(403);
    expect((await call(app, "delete", myUrl, readerCookie)).status).toBe(200);
  });

  it("a reader cannot feature their own post", async () => {
    const created = await call(app, "post", "/api/blogs", readerCookie).send(newPost({ isFeatured: true }));

    expect(created.body.isFeatured).toBe(false);
  });

  it("makes the slug unique when two posts have the same title", async () => {
    await call(app, "post", "/api/blogs", editorCookie).send(newPost());
    const second = await call(app, "post", "/api/blogs", editorCookie).send(newPost());

    expect(second.body.slug).toBe("my-first-post-1");
  });

  it("uses a custom slug when one is given", async () => {
    const response = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ slug: "Introduction to React!" }));

    expect(response.body.slug).toBe("introduction-to-react");
  });

  it("rejects a missing title and an unknown category", async () => {
    const noTitle = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ title: "" }));
    const badCategory = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ category: "Made Up" }));

    expect(noTitle.status).toBe(400);
    expect(badCategory.status).toBe(400);
  });

  it("saves tags and creates them in the tag list", async () => {
    await call(app, "post", "/api/blogs", editorCookie).send(newPost({ tags: ["React", "Node"] }));

    const tags = await call(app, "get", "/api/tags");
    expect(tags.body.map((tag) => tag.name)).toEqual(expect.arrayContaining(["React", "Node"]));
  });

  it("only an admin can make a post featured", async () => {
    const byEditor = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ isFeatured: true }));
    const byAdmin = await call(app, "post", "/api/blogs", adminCookie).send(newPost({ title: "Admin post", isFeatured: true }));

    expect(byEditor.body.isFeatured).toBe(false);
    expect(byAdmin.body.isFeatured).toBe(true);

    const featured = await call(app, "get", "/api/blogs/featured");
    expect(featured.body).toHaveLength(1);
  });
});

describe("Draft, publish and schedule", () => {
  it("a draft is hidden from visitors until it is published", async () => {
    const draft = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ status: "draft" }));

    const list = await call(app, "get", "/api/blogs");
    const page = await call(app, "get", `/api/blogs/slug/${draft.body.slug}`);

    expect(list.body.blogs).toHaveLength(0);
    expect(page.status).toBe(404);

    await call(app, "put", `/api/blogs/${draft.body._id}`, editorCookie).send({ status: "published" });

    const after = await call(app, "get", "/api/blogs");
    expect(after.body.blogs).toHaveLength(1);
  });

  it("does not send the full content in the list", async () => {
    await createLivePost(editor);

    const list = await call(app, "get", "/api/blogs");
    expect(list.body.blogs[0].content).toBeUndefined();
  });

  it("rejects a scheduled time that is not in the future", async () => {
    const past = new Date(Date.now() - 60 * 1000).toISOString();
    const noDate = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ status: "scheduled" }));
    const pastDate = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ status: "scheduled", scheduledAt: past }));

    expect(noDate.status).toBe(400);
    expect(pastDate.status).toBe(400);
  });

  it("a scheduled post is hidden, then published when its time comes", async () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const created = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ status: "scheduled", scheduledAt: future }));

    expect(created.status).toBe(201);
    expect(created.body.status).toBe("scheduled");
    expect((await call(app, "get", "/api/blogs")).body.blogs).toHaveLength(0);

    expect(await publishDuePosts()).toBe(0);

    await Post.updateOne({ _id: created.body._id }, { publishAt: new Date(Date.now() - 1000) });

    expect(await publishDuePosts()).toBe(1);
    expect((await call(app, "get", "/api/blogs")).body.blogs).toHaveLength(1);
  });

  it("editing a scheduled post without a new date keeps the old date", async () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const created = await call(app, "post", "/api/blogs", editorCookie).send(newPost({ status: "scheduled", scheduledAt: future }));

    const edit = await call(app, "put", `/api/blogs/${created.body._id}`, editorCookie).send({ title: "New title" });

    expect(edit.status).toBe(200);
    expect(edit.body.status).toBe("scheduled");
    expect(new Date(edit.body.publishAt).toISOString()).toBe(future);
  });

  it("a post with a future publish time is not shown even if it says published", async () => {
    await createLivePost(editor, { publishAt: new Date(Date.now() + 60 * 60 * 1000) });

    const list = await call(app, "get", "/api/blogs");
    expect(list.body.blogs).toHaveLength(0);
  });
});

describe("Editing and deleting", () => {
  it("only the author or an admin can edit", async () => {
    const created = await call(app, "post", "/api/blogs", editorCookie).send(newPost());
    const url = `/api/blogs/${created.body._id}`;

    expect((await call(app, "put", url, otherCookie).send({ title: "Stolen" })).status).toBe(403);
    expect((await call(app, "put", url, editorCookie).send({ title: "Mine" })).status).toBe(200);
    expect((await call(app, "put", url, adminCookie).send({ title: "Admin edit" })).status).toBe(200);
  });

  it("keeps the slug when the title changes", async () => {
    const created = await call(app, "post", "/api/blogs", editorCookie).send(newPost());
    const edit = await call(app, "put", `/api/blogs/${created.body._id}`, editorCookie).send({ title: "A Different Title" });

    expect(edit.body.slug).toBe("my-first-post");
  });

  it("only the author or an admin can delete", async () => {
    const created = await call(app, "post", "/api/blogs", editorCookie).send(newPost());
    const url = `/api/blogs/${created.body._id}`;

    expect((await call(app, "delete", url, otherCookie)).status).toBe(403);
    expect((await call(app, "delete", url, editorCookie)).status).toBe(200);
    expect(await Post.countDocuments()).toBe(0);
  });

  it("an editor sees only their own posts in manage, an admin sees all", async () => {
    await createLivePost(editor);
    await createLivePost(otherEditor);

    const mine = await call(app, "get", "/api/blogs/manage", editorCookie);
    const all = await call(app, "get", "/api/blogs/manage", adminCookie);

    expect(mine.body.posts).toHaveLength(1);
    expect(all.body.posts).toHaveLength(2);
  });

  it("an editor cannot open another editor's post in the edit form", async () => {
    const post = await createLivePost(otherEditor);

    const response = await call(app, "get", `/api/blogs/${post._id}/edit`, editorCookie);
    expect(response.status).toBe(403);
  });
});

describe("Reading posts", () => {
  it("paginates the list", async () => {
    for (let number = 1; number <= 12; number++) {
      await createLivePost(editor, { title: `Post ${number}` });
    }

    const response = await call(app, "get", "/api/blogs?limit=5&page=3");

    expect(response.body.blogs).toHaveLength(2);
    expect(response.body.totalPages).toBe(3);
    expect(response.body.totalBlogs).toBe(12);
    expect(response.body.currentPage).toBe(3);
  });

  it("filters by category slug and by search words", async () => {
    await createLivePost(editor, { title: "Learn React", category: "Web and Mobile App Development" });
    await createLivePost(editor, { title: "Stay safe online", category: "Cybersecurity" });

    const byCategory = await call(app, "get", "/api/blogs?category=cybersecurity");
    const bySearch = await call(app, "get", "/api/blogs?search=react");

    expect(byCategory.body.blogs.map((blog) => blog.title)).toEqual(["Stay safe online"]);
    expect(bySearch.body.blogs.map((blog) => blog.title)).toEqual(["Learn React"]);
  });

  it("does not treat a search like '.*' as a pattern", async () => {
    await createLivePost(editor, { title: "Plain title" });

    const response = await call(app, "get", "/api/blogs?search=.*");
    expect(response.body.blogs).toHaveLength(0);
  });

  it("opens a post by slug, and also by the old id link", async () => {
    const post = await createLivePost(editor, { slug: "hello-world" });

    expect((await call(app, "get", "/api/blogs/slug/hello-world")).status).toBe(200);
    expect((await call(app, "get", `/api/blogs/slug/${post._id}`)).status).toBe(200);
    expect((await call(app, "get", "/api/blogs/slug/missing")).status).toBe(404);
  });

  it("opening a post does not add a view, the view endpoint does", async () => {
    const post = await createLivePost(editor, { slug: "counting" });

    await call(app, "get", "/api/blogs/slug/counting");
    expect((await Post.findById(post._id)).views).toBe(0);

    const response = await call(app, "post", `/api/blogs/${post._id}/view`);
    expect(response.body.views).toBe(1);
  });

  it("trending shows the most viewed post first", async () => {
    await createLivePost(editor, { title: "Quiet", views: 1 });
    await createLivePost(editor, { title: "Popular", views: 50 });

    const response = await call(app, "get", "/api/blogs/trending");
    expect(response.body[0].title).toBe("Popular");
  });

  it("finds related posts and previous / next posts", async () => {
    const old = await createLivePost(editor, { title: "Old", publishAt: new Date(Date.now() - 3 * 3600 * 1000) });
    const middle = await createLivePost(editor, { title: "Middle", publishAt: new Date(Date.now() - 2 * 3600 * 1000) });
    const latest = await createLivePost(editor, { title: "Latest", publishAt: new Date(Date.now() - 3600 * 1000) });

    const adjacent = await call(app, "get", `/api/blogs/adjacent/${middle._id}`);
    expect(adjacent.body.previous.title).toBe("Old");
    expect(adjacent.body.next.title).toBe("Latest");

    const related = await call(app, "get", `/api/blogs/related/${old._id}`);
    const titles = related.body.map((blog) => blog.title);
    expect(titles).toEqual(expect.arrayContaining(["Middle", "Latest"]));
    expect(titles).not.toContain("Old");
    expect(latest).toBeDefined();
  });

  it("rejects an invalid id", async () => {
    const response = await call(app, "get", "/api/blogs/related/not-an-id");
    expect(response.status).toBe(400);
  });
});
