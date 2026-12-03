import { afterEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BlogCard from "../components/BlogCard";
import { sampleBlog } from "./testUtils";

describe("BlogCard", () => {
    it("shows the title, excerpt, author and reading time", () => {
        render(<MemoryRouter><BlogCard blog={sampleBlog} /></MemoryRouter>);

        expect(screen.getByText("Introduction to React")).toBeInTheDocument();
        expect(screen.getByText("Learn the basics of React.")).toBeInTheDocument();
        expect(screen.getByText("Asha")).toBeInTheDocument();
        expect(screen.getByText("4 min read")).toBeInTheDocument();
    });

    it("links to the slug address and to the category page", () => {
        render(<MemoryRouter><BlogCard blog={sampleBlog} /></MemoryRouter>);

        expect(screen.getByRole("link", { name: "Introduction to React" })).toHaveAttribute("href", "/blog/introduction-to-react");
        expect(screen.getByRole("link", { name: sampleBlog.category })).toHaveAttribute(
            "href",
            "/category/web-and-mobile-app-development"
        );
    });

    it("loads the image lazily when there is one", () => {
        render(<MemoryRouter><BlogCard blog={{ ...sampleBlog, image: "photo.webp" }} /></MemoryRouter>);

        expect(screen.getByAltText("Introduction to React")).toHaveAttribute("loading", "lazy");
    });

    it("has a Read more link to the article", () => {
        render(<MemoryRouter><BlogCard blog={sampleBlog} /></MemoryRouter>);

        expect(screen.getByRole("link", { name: /read more/i })).toHaveAttribute("href", "/blog/introduction-to-react");
    });

    describe("Edit and Delete buttons", () => {
        afterEach(() => localStorage.clear());

        it("are shown to the writer of the article", () => {
            localStorage.setItem("user", JSON.stringify({ _id: "writer1", role: "user" }));
            const blog = { ...sampleBlog, author: { _id: "writer1", name: "Asha" } };

            render(<MemoryRouter><BlogCard blog={blog} onDeleted={() => {}} /></MemoryRouter>);

            expect(screen.getByRole("link", { name: "Edit" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
        });

        it("are hidden from other people", () => {
            localStorage.setItem("user", JSON.stringify({ _id: "someone-else", role: "user" }));
            const blog = { ...sampleBlog, author: { _id: "writer1", name: "Asha" } };

            render(<MemoryRouter><BlogCard blog={blog} onDeleted={() => {}} /></MemoryRouter>);

            expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
            expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
        });
    });
});
