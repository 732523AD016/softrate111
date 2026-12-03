const bcrypt = require("bcryptjs");

const User = require("../models/User");
const HttpError = require("../utils/httpError");
const { sendTokenCookie, clearTokenCookie } = require("../utils/token");
const { removeImage } = require("../utils/imageProcessor");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    bio: user.bio,
    photo: user.photo
  };
}

async function register(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw new HttpError(400, "All fields are required");
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, "Please enter a valid email");
  }

  if (password.length < 6) {
    throw new HttpError(400, "Password must be at least 6 characters");
  }

  const oldUser = await User.findOne({ email: email.toLowerCase() });

  if (oldUser) {
    throw new HttpError(400, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({ name, email, password: hashedPassword });

  res.status(201).json({ message: "Registered successfully" });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new HttpError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: String(email).toLowerCase() });
  const passwordMatches = user && (await bcrypt.compare(password, user.password));

  if (!passwordMatches) {
    throw new HttpError(400, "Wrong email or password");
  }

  sendTokenCookie(res, user);
  res.json({ user: publicUser(user) });
}

function logout(req, res) {
  clearTokenCookie(res);
  res.json({ message: "Logged out" });
}

async function getProfile(req, res) {
  const user = await User.findById(req.user.id);

  res.json(publicUser(user));
}

async function applyProfileChanges(user, body, newPhoto) {
  const oldPhoto = user.photo;

  if (body.name !== undefined) {
    if (!body.name.trim()) throw new HttpError(400, "Name cannot be empty");
    user.name = body.name.trim();
  }

  if (body.bio !== undefined) user.bio = body.bio;
  if (newPhoto) user.photo = newPhoto;

  await user.save();

  if (newPhoto) removeImage(oldPhoto);
}

async function updateProfile(req, res) {
  const newPhoto = req.file?.filename;

  try {
    const user = await User.findById(req.user.id);
    await applyProfileChanges(user, req.body, newPhoto);

    res.json(publicUser(user));
  } catch (error) {
    removeImage(newPhoto);
    throw error;
  }
}

module.exports = { register, login, logout, getProfile, updateProfile, applyProfileChanges, publicUser };
