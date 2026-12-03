import { API_URL, SERVER_URL } from "../config";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function getUser() {
    try {
        return JSON.parse(localStorage.getItem("user"));
    } catch (error) {
        return null;
    }
}

export function saveLogin(user) {
    localStorage.setItem("user", JSON.stringify(user));
}

export function clearLogin() {
    localStorage.removeItem("user");
}

export async function logout() {
    try {
        await apiRequest("/auth/logout", { method: "POST" });
    } catch (error) {
    }

    clearLogin();
}

export function getPostList(data) {
    if (Array.isArray(data)) return data;
    return data.posts || data.blogs || [];
}
export function isPublished(post) {
    return !post.status || post.status === "published";
}

export function getImageUrl(image) {
    if (!image) return "";
    if (image.startsWith("http")) return image;
    if (image.startsWith("/")) return SERVER_URL + image;

    return `${SERVER_URL}/uploads/${image}`;
}

export function formatDate(date, emptyText = "Recently published") {
    if (!date) return emptyText;

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

export function getAuthorName(author, emptyName = "Unknown") {
    if (!author) return emptyName;
    if (typeof author === "string") return author;

    return author.name || author.username || emptyName;
}
export function getShortText(content, length) {
    if (!content) return "";

    const text = content.replace(/<[^>]*>/g, "").trim();

    if (text.length <= length) return text;
    return text.slice(0, length) + "...";
}

export function getTagList(tags) {
    if (Array.isArray(tags)) return tags;
    if (tags) return [tags];
    return [];
}

export function makeSlug(text) {
    return String(text || "")
        .toLowerCase()
        .trim()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}
export function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export function checkImage(file) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return "Please select a JPG, PNG, WebP or GIF image.";
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return "Image must be below 5 MB.";
    }

    return "";}
export function isStaff(user) {
    return Boolean(user) && ["admin", "editor"].includes(user.role);
}

export function getPostUrl(post) {
    return `/blog/${post.slug || post._id}`;
}

export async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
    const headers = { "X-Requested-With": "XMLHttpRequest" };
    let payload = body;

    if (body && !(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
        payload = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: payload,
        credentials: "include" // sends the login cookie
    });
    const data = await response.json().catch(() => ({}));

    if (response.status === 401 && auth) {
        clearLogin();
        window.location.assign("/login");
    }

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

export function toDateTimeLocal(date) {
    const value = new Date(date);
    const offset = value.getTimezoneOffset() * 60000;

    return new Date(value.getTime() - offset).toISOString().slice(0, 16);
}
