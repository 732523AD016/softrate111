import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BlogList from "../pages/BlogList";
import Contact from "../pages/Contact";
import { mockApi, renderPage, sampleBlog } from "./testUtils";

describe("Blog list page", () => {
    it("shows the articles from the server", async () => {
        mockApi({
            "/categories": [],
            "/blogs": { blogs: [sampleBlog], totalPages: 1, totalBlogs: 1, currentPage: 1 }
        });

        renderPage(<BlogList />, { route: "/blogs" });

        expect(await screen.findByText("Introduction to React")).toBeInTheDocument();
        expect(screen.getByText("1 article found")).toBeInTheDocument();
    });

    it("sends the search word and page number to the server", async () => {
        const fetchMock = mockApi({
            "/categories": [],
            "/blogs": { blogs: [], totalPages: 1, totalBlogs: 0 }
        });

        renderPage(<BlogList />, { route: "/blogs?search=react&page=2" });

        await waitFor(() => {
            const urls = fetchMock.mock.calls.map((call) => String(call[0]));
            expect(urls.some((url) => url.includes("search=react") && url.includes("page=2"))).toBe(true);
        });
    });

    it("tells the visitor when nothing matches", async () => {
        mockApi({ "/categories": [], "/blogs": { blogs: [], totalPages: 1, totalBlogs: 0 } });

        renderPage(<BlogList />, { route: "/blogs?search=zzz" });

        expect(await screen.findByText(/No articles match/)).toBeInTheDocument();
    });
});

describe("Contact page", () => {
    it("asks for the missing fields before sending", async () => {
        const fetchMock = mockApi({ "/settings": {} });
        renderPage(<Contact />, { route: "/contact" });

        await userEvent.click(screen.getByRole("button", { name: "Send message" }));

        expect(screen.getByRole("alert")).toHaveTextContent("Please fill your name, email and message.");
        expect(fetchMock.mock.calls.some((call) => String(call[0]).includes("/contact"))).toBe(false);
    });

    it("sends a valid message and shows the thank you text", async () => {
        const fetchMock = mockApi({ "/settings": {}, "/contact": { message: "Thank you for contacting us" } });
        renderPage(<Contact />, { route: "/contact" });

        await userEvent.type(screen.getByLabelText("Name"), "Asha");
        await userEvent.type(screen.getByLabelText("Email"), "asha@test.com");
        await userEvent.type(screen.getByLabelText("Message"), "I really like your blog.");
        await userEvent.click(screen.getByRole("button", { name: "Send message" }));

        expect(await screen.findByText("Thank you for contacting us")).toBeInTheDocument();

        const sent = fetchMock.mock.calls.find((call) => String(call[0]).endsWith("/contact"));
        expect(sent[1].method).toBe("POST");
        expect(JSON.parse(sent[1].body).email).toBe("asha@test.com");
    });
});
