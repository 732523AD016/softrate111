const Setting = require("../models/Setting");
const HttpError = require("../utils/httpError");

const EDITABLE_FIELDS = [
  "siteName", "tagline", "defaultMetaDescription",
  "companyName", "aboutText", "aboutContent", "address", "email", "phone",
  "facebookUrl", "twitterUrl", "instagramUrl", "linkedinUrl", "youtubeUrl",
  "googleAnalyticsId", "searchConsoleCode"
];

const URL_FIELDS = ["facebookUrl", "twitterUrl", "instagramUrl", "linkedinUrl", "youtubeUrl"];

async function loadSettings() {
  const existing = await Setting.findOne();

  return existing || (await Setting.create({}));
}

function checkSettings(body) {
  for (const field of URL_FIELDS) {
    if (body[field] && !/^https?:\/\//i.test(body[field])) {
      throw new HttpError(400, "Social links must start with http:// or https://");
    }
  }

  if (body.googleAnalyticsId && !/^G-[A-Z0-9]+$/.test(body.googleAnalyticsId)) {
    throw new HttpError(400, "Google Analytics ID looks like G-XXXXXXXXXX");
  }

  if (body.searchConsoleCode && !/^[\w-]+$/.test(body.searchConsoleCode)) {
    throw new HttpError(400, "Search Console code can only have letters, numbers, - and _");
  }
}

async function getSettings(req, res) {
  res.json(await loadSettings());
}

async function updateSettings(req, res) {
  checkSettings(req.body);

  const settings = await loadSettings();

  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) settings[field] = req.body[field];
  }

  await settings.save();

  res.json(settings);
}

module.exports = { getSettings, updateSettings, loadSettings };
