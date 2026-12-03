import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Pagination from "../components/Pagination";

describe("Pagination", () => {
    it("shows nothing when there is only one page", () => {
        const { container } = render(<Pagination page={1} totalPages={1} onPageChange={() => {}} />);

        expect(container).toBeEmptyDOMElement();
    });

    it("disables Previous on the first page and Next on the last page", () => {
        const { rerender } = render(<Pagination page={1} totalPages={3} onPageChange={() => {}} />);
        expect(screen.getByText("Previous")).toBeDisabled();

        rerender(<Pagination page={3} totalPages={3} onPageChange={() => {}} />);
        expect(screen.getByText("Next")).toBeDisabled();
    });

    it("asks for the next page and for a chosen page", async () => {
        const onPageChange = vi.fn();
        render(<Pagination page={2} totalPages={4} onPageChange={onPageChange} />);

        await userEvent.click(screen.getByText("Next"));
        await userEvent.click(screen.getByText("4"));

        expect(onPageChange).toHaveBeenNthCalledWith(1, 3);
        expect(onPageChange).toHaveBeenNthCalledWith(2, 4);
    });

    it("marks the current page", () => {
        render(<Pagination page={2} totalPages={3} onPageChange={() => {}} />);

        expect(screen.getByText("2")).toHaveClass("active");
    });
});
