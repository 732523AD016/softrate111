import "../../styles/admin-common.css";
import "../../styles/admin-dashboard.css";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getUser, logout } from "../utils/helpers";

const staffLinks = [
    { to: "/admin/dashboard", icon: "▦", label: "Dashboard" },
    { to: "/admin/posts", icon: "▤", label: "Manage Posts" },
    { to: "/create-blog", icon: "＋", label: "Create Blog" },
    { to: "/admin/categories", icon: "▣", label: "Categories" },
    { to: "/admin/tags", icon: "#", label: "Tags" },
    { to: "/profile", icon: "♙", label: "My Profile" }
];

const adminLinks = [
    { to: "/admin/users", icon: "☰", label: "Manage Users" },
    { to: "/admin/authors", icon: "✎", label: "Authors" },
    { to: "/admin/messages", icon: "✉", label: "Messages" },
    { to: "/admin/settings", icon: "⚙", label: "Site & SEO Settings" }
];

function AdminLayout() {
    const navigate = useNavigate();
    const user = getUser();
    const links = user?.role === "admin" ? [...staffLinks, ...adminLinks] : staffLinks;

    async function handleLogout() {
        await logout();
        navigate("/login");
    }

    return (
        <div className="admin-dashboard">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <h2>BlogSpace</h2>
                    <span>{user?.role === "admin" ? "Admin Panel" : "Editor Panel"}</span>
                </div>

                <nav className="admin-nav" aria-label="Admin">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) => (isActive ? "active" : "")}
                        >
                            <span>{link.icon}</span> {link.label}
                        </NavLink>
                    ))}
                    <NavLink to="/">
                        <span>⌂</span> Visit Website
                    </NavLink>
                </nav>

                <button type="button" className="admin-logout" onClick={handleLogout}>
                    ↪ Logout
                </button>
            </aside>

            <main className="admin-main">
                <Outlet />
            </main>
        </div>
    );
}

export default AdminLayout;
