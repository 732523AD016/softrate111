const makeSlug = require("../../utils/makeSlug");
const { getReadingTime, makeExcerpt, parseTags, stripHtml, escapeRegex } = require("../../utils/postHelpers");
const { looksLikeImage } = require("../../utils/imageProcessor");

describe("makeSlug", () => {
  it("makes readable lowercase slugs", () => {
    expect(makeSlug("Introduction to React")).toBe("introduction-to-react");
    expect(makeSlug("  Hello, World!!  ")).toBe("hello-world");
    expect(makeSlug("AI & ML")).toBe("ai-and-ml");
  });

  it("returns an empty text for nothing", () => {
    expect(makeSlug("")).toBe("");
    expect(makeSlug(undefined)).toBe("");
  });
});

describe("post helpers", () => {
  it("removes html tags", () => {
    expect(stripHtml("<p>Hello <b>world</b></p>")).toBe("Hello world");
  });

  it("calculates reading time at 200 words per minute, minimum 1", () => {
    expect(getReadingTime("<p>short</p>")).toBe(1);
    expect(getReadingTime("<p>" + "word ".repeat(450) + "</p>")).toBe(3);
  });

  it("cuts a long excerpt and keeps a short one", () => {
    expect(makeExcerpt("<p>Short text</p>")).toBe("Short text");
    expect(makeExcerpt("<p>" + "hello ".repeat(60) + "</p>").length).toBeLessThanOrEqual(163);
  });

  it("cleans tags from text, JSON and arrays", () => {
    expect(parseTags("a, #b, a")).toEqual(["a", "b"]);
    expect(parseTags('["x","y"]')).toEqual(["x", "y"]);
    expect(parseTags(["x", " y "])).toEqual(["x", "y"]);
    expect(parseTags("")).toEqual([]);
  });

  it("escapes regular expression characters", () => {
    expect(escapeRegex("a.b*c")).toBe("a\\.b\\*c");
  });
});

describe("looksLikeImage", () => {
  it("accepts real image signatures", () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(12)]);
    const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(12)]);
    const webp = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBP"), Buffer.alloc(4)]);

    expect(looksLikeImage(png)).toBe(true);
    expect(looksLikeImage(jpeg)).toBe(true);
    expect(looksLikeImage(webp)).toBe(true);
  });

  it("rejects a script or text renamed to .jpg", () => {
    expect(looksLikeImage(Buffer.from("<?php echo 'hacked'; ?> some more text"))).toBe(false);
    expect(looksLikeImage(Buffer.alloc(3))).toBe(false);
  });
});
