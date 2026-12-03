import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import { saveLogin } from "../utils/helpers";

function renderRoute(roles) {
    render(
        <MemoryRouter initialEntries={["/admin"]}>
            <Routes>
                <Route path="/" element={<p>Home page</p>} />
                <Route path="/login" element={<p>Login page</p>} />
                <Route
                    path="/admin"
                    element={<ProtectedRoute roles={roles}><p>Secret area</p></ProtectedRoute>}
                />
            </Routes>
        </MemoryRouter>
    );
}

describe("ProtectedRoute", () => {
    it("sends a visitor who is not logged in to the login page", () => {
        renderRoute(["admin", "editor"]);

        expect(screen.getByText("Login page")).toBeInTheDocument();
        expect(screen.queryByText("Secret area")).not.toBeInTheDocument();
    });

    it("sends a reader to the home page", () => {
        saveLogin({ name: "Reader", role: "user" });
        renderRoute(["admin", "editor"]);

        expect(screen.getByText("Home page")).toBeInTheDocument();
    });

    it("lets an editor in", () => {
        saveLogin({ name: "Editor", role: "editor" });
        renderRoute(["admin", "editor"]);

        expect(screen.getByText("Secret area")).toBeInTheDocument();
    });

    it("keeps an editor out of an admin-only page", () => {
        saveLogin({ name: "Editor", role: "editor" });
        renderRoute(["admin"]);

        expect(screen.queryByText("Secret area")).not.toBeInTheDocument();
    });
});
