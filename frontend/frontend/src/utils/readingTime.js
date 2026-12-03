
function readingTime(content) {
    if (!content) return "1 min read";

    const plainText = content.replace(/<[^>]*>/g, " ");
    const words = plainText.trim().split(/\s+/).filter(Boolean);

    const minutes = Math.max(1, Math.ceil(words.length / 200));

    return `${minutes} min read`;
}

export default readingTime;
