const cron = require("node-cron");
const Post = require("../models/Post");

async function publishDuePosts() {
  const result = await Post.updateMany(
    { status: "scheduled", publishAt: { $lte: new Date() } },
    { $set: { status: "published" } }
  );

  return result.modifiedCount;
}

function startScheduledPosts() {
  cron.schedule("* * * * *", async () => {
    try {
      const count = await publishDuePosts();

      if (count > 0) console.log(`${count} scheduled blog(s) published.`);
    } catch (error) {
      console.error("Scheduled publishing error:", error.message);
    }
  });

  console.log("Scheduled post checker started.");
}

module.exports = startScheduledPosts;
module.exports.publishDuePosts = publishDuePosts;
