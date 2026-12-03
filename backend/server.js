const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const connectDB = require("./config/db");
const seedCategories = require("./config/seedCategories");
const migratePosts = require("./config/migratePosts");
const startScheduledPosts = require("./config/scheduledPosts");

function checkEnvironment() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in the .env file");
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long");
  }
}

async function startServer() {
  try {
    checkEnvironment();
    await connectDB();

    await seedCategories();
    await migratePosts();
    startScheduledPosts();

    const app = require("./app");
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
