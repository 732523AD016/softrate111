process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-key-that-is-long-enough-123456";
process.env.FRONTEND_URL = "http://localhost:5173";

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

const User = require("../models/User");
const Post = require("../models/Post");
const seedCategories = require("../config/seedCategories");

const PASSWORD = "password123";
let mongoServer;

async function startDatabase() {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await seedCategories();
}

async function stopDatabase() {
  await mongoose.disconnect();
  await mongoServer.stop();
}

async function clearData() {
  const collections = Object.values(mongoose.connection.collections);

  for (const collection of collections) {
    if (collection.collectionName !== "categories") await collection.deleteMany({});
  }
}

async function createUser(role = "user", name = role) {
  return User.create({
    name,
    email: `${name}@test.com`,
    password: await bcrypt.hash(PASSWORD, 4),
    role
  });
}

function call(app, method, url, cookie) {
  const req = request(app)[method](url);

  if (cookie) req.set("Cookie", cookie).set("X-Requested-With", "XMLHttpRequest");

  return req;
}

async function loginAs(app, user) {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: user.email, password: PASSWORD });

  return response.headers["set-cookie"][0].split(";")[0];
}

async function createLivePost(author, overrides = {}) {
  return Post.create({
    title: "Sample post",
    slug: `sample-post-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    content: "<p>Some content for this post</p>",
    category: "Cybersecurity",
    author: author._id,
    status: "published",
    publishAt: new Date(Date.now() - 60 * 1000),
    ...overrides
  });
}

module.exports = {
  PASSWORD,
  startDatabase,
  stopDatabase,
  clearData,
  createUser,
  createLivePost,
  call,
  loginAs
};
