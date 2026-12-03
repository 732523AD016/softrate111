import { describe, expect, it, vi } from "vitest";
import {
    apiRequest,
    checkImage,
    formatDate,
    getImageUrl,
    getPostUrl,
    isStaff,
    isValidEmail,
    makeSlug,
    saveLogin,
    getUser,
    toDateTimeLocal
} from "../utils/helpers";
import { mockApi } from "./testUtils";

describe("makeSlug", () => {
    it("matches the backend rules", () => {
        expect(makeSlug("Introduction to React")).toBe("introduction-to-react");
        expect(makeSlug("AI & ML")).toBe("ai-and-ml");
        expect(makeSlug("  Hello, World!!  ")).toBe("hello-world");
        expect(makeSlug("")).toBe("");
    });
});

describe("small helpers", () => {
    it("builds the article address from the slug, or the id for old posts", () => {
        expect(getPostUrl({ slug: "my-post", _id: "1" })).toBe("/blog/my-post");
        expect(getPostUrl({ _id: "abc" })).toBe("/blog/abc");
    });

    it("knows who is staff", () => {
        expect(isStaff({ role: "admin" })).toBe(true);
        expect(isStaff({ role: "editor" })).toBe(true);
        expect(isStaff({ role: "user" })).toBe(false);
        expect(isStaff(null)).toBe(false);
    });

    it("checks emails", () => {
        expect(isValidEmail("asha@test.com")).toBe(true);
        expect(isValidEmail("asha@test")).toBe(false);
    });

    it("makes image addresses", () => {
        expect(getImageUrl("")).toBe("");
        expect(getImageUrl("https://site.com/a.webp")).toBe("https://site.com/a.webp");
        expect(getImageUrl("photo.webp")).toContain("/uploads/photo.webp");
    });

    it("formats dates and has a fallback", () => {
        expect(formatDate(null)).toBe("Recently published");
        expect(formatDate("2026-12-05T10:00:00.000Z")).toContain("2026");
    });

    it("gives a value that a datetime-local input accepts", () => {
        expect(toDateTimeLocal("2026-12-05T10:00:00.000Z")).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    });

    it("saves only the user, never a token", () => {
        saveLogin({ name: "Asha", role: "editor" });

        expect(getUser().name).toBe("Asha");
        expect(localStorage.getItem("token")).toBeNull();
    });
});

describe("checkImage", () => {
    it("accepts a normal image", () => {
        expect(checkImage({ type: "image/png", size: 1000 })).toBe("");
    });

    it("rejects other file types and files over 5 MB", () => {
        expect(checkImage({ type: "application/pdf", size: 1000 })).not.toBe("");
        expect(checkImage({ type: "image/jpeg", size: 6 * 1024 * 1024 })).not.toBe("");
    });
});

describe("apiRequest", () => {
    it("sends the cookie and the CSRF header", async () => {
        const fetchMock = mockApi({ "/blogs": { ok: true } });

        await apiRequest("/blogs", { method: "POST", body: { title: "Hi" } });

        const options = fetchMock.mock.calls[0][1];
        expect(options.credentials).toBe("include");
        expect(options.headers["X-Requested-With"]).toBe("XMLHttpRequest");
        expect(options.headers["Content-Type"]).toBe("application/json");
        expect(options.body).toBe(JSON.stringify({ title: "Hi" }));
    });

    it("does not set a content type for file uploads", async () => {
        const fetchMock = mockApi({ "/blogs": {} });

        await apiRequest("/blogs", { method: "POST", body: new FormData() });

        expect(fetchMock.mock.calls[0][1].headers["Content-Type"]).toBeUndefined();
    });

    it("throws the message sent by the server", async () => {
        mockApi({ "/blogs": { message: "Title is required" } }, 400);

        await expect(apiRequest("/blogs")).rejects.toThrow("Title is required");
    });

    it("forgets the user and goes to login when the session ended", async () => {
        saveLogin({ name: "Asha", role: "editor" });
        mockApi({ "/admin": { message: "Please login first" } }, 401);

        const assign = vi.fn();
        vi.stubGlobal("location", { assign });

        await expect(apiRequest("/admin/dashboard", { auth: true })).rejects.toThrow();

        expect(getUser()).toBeNull();
        expect(assign).toHaveBeenCalledWith("/login");
    });
});
