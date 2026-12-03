require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Tag = require("./models/Tag");
const seedCategories = require("./config/seedCategories");
const makeSlug = require("./utils/makeSlug");

const tags = [
  "Web Development",
  "JavaScript",
  "React",
  "Node.js",
  "MongoDB",
  "Programming",
  "Learning",
  "Travel Tips",
  "Healthy Living",
  "Digital Marketing"
];

// Creates the first admin when ADMIN_EMAIL and ADMIN_PASSWORD are set in .env
async function createAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  const email = ADMIN_EMAIL.toLowerCase();
  const exists = await User.exists({ email });

  if (exists) {
    await User.updateOne({ email }, { role: "admin" });
    console.log("Existing user is now an admin:", email);
    return;
  }

  await User.create({
    name: "Admin",
    email,
    password: await bcrypt.hash(ADMIN_PASSWORD, 10),
    role: "admin"
  });
  console.log("Admin created:", email);
}

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    await seedCategories();

    for (const name of tags) {
      const slug = makeSlug(name);
      await Tag.updateOne({ slug }, { $setOnInsert: { name, slug } }, { upsert: true });
    }

    await createAdmin();

    console.log("Seed finished");
  } catch (error) {
    console.log("Seed error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
