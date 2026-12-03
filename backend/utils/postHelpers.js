const WORDS_PER_MINUTE = 200;
const EXCERPT_LENGTH = 160;

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countWords(html) {
  const text = stripHtml(html);
  return text ? text.split(" ").length : 0;
}

function getReadingTime(html) {
  return Math.max(1, Math.ceil(countWords(html) / WORDS_PER_MINUTE));
}

function makeExcerpt(html) {
  const text = stripHtml(html);

  if (text.length <= EXCERPT_LENGTH) return text;
  return text.slice(0, EXCERPT_LENGTH).trim() + "...";
}

function parseTags(tags) {
  if (!tags) return [];

  let list = tags;

  if (typeof tags === "string") {
    try {
      list = JSON.parse(tags);
    } catch {
      list = tags.split(",");
    }
  }

  if (!Array.isArray(list)) return [];

  const cleaned = list
    .map((tag) => String(tag).trim().replace(/^#/, ""))
    .filter(Boolean);

  return [...new Set(cleaned)];
}

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  stripHtml,
  getReadingTime,
  makeExcerpt,
  parseTags,
  escapeRegex
};
