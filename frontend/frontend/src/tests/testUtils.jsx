import { render } from "@testing-library/react";
import { vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { SettingsProvider } from "../context/SettingsContext";

export function mockApi(routes = {}, status = 200) {
    const fetchMock = vi.fn((url) => {
        const path = Object.keys(routes).find((route) => String(url).includes(route));
        const data = path ? routes[path] : {};

        return Promise.resolve({
            ok: status < 400,
            status,
            json: () => Promise.resolve(data)
        });
    });

    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
}

export function renderPage(page, { route = "/" } = {}) {
    return render(
        <HelmetProvider>
            <SettingsProvider>
                <MemoryRouter initialEntries={[route]}>{page}</MemoryRouter>
            </SettingsProvider>
        </HelmetProvider>
    );
}

export const sampleBlog = {
    _id: "64b000000000000000000001",
    title: "Introduction to React",
    slug: "introduction-to-react",
    excerpt: "Learn the basics of React.",
    category: "Web and Mobile App Development",
    readingTime: 4,
    author: { name: "Asha" },
    publishAt: "2026-11-01T10:00:00.000Z",
    image: ""
};
