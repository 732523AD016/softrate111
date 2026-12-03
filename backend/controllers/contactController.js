const Message = require("../models/Message");
const HttpError = require("../utils/httpError");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendMessage(req, res) {
  const { name, email, subject, message, website } = req.body;

  if (website) return res.status(201).json({ message: "Thank you for contacting us" });

  if (!name || !name.trim() || !email || !message || !message.trim()) {
    throw new HttpError(400, "Name, email and message are required");
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, "Please enter a valid email");
  }

  if (message.trim().length < 10) {
    throw new HttpError(400, "Message must be at least 10 characters");
  }

  await Message.create({ name, email, subject, message });

  res.status(201).json({ message: "Thank you for contacting us. We will reply soon." });
}

module.exports = { sendMessage };
