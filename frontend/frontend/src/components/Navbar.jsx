import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import useCategories from "../utils/useCategories";
import { getUser, logout, isStaff } from "../utils/helpers";
import logo from "../assets/softrate-logo.jpg";
import "../styles/Navbar.css";

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const user = getUser();
    const { settings } = useSettings();
    const categories = useCategories();

    const [search, setSearch] = useState("");
    const [showCategories, setShowCategories] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        setShowCategories(false);
        setShowMenu(false);
    }, [location.pathname]);

    function handleSearch(event) {
        event.preventDefault();

        const text = search.trim();
        if (!text) return;

        navigate(`/blogs?search=${encodeURIComponent(text)}`);
        setSearch("");
    }

    async function handleLogout() {
        await logout();
        navigate("/login");
    }

    return (
        <header className="site-navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-logo" aria-label={`${settings.siteName} home`}>
                    <img src={logo} alt="Softrate logo" width="161" height="148" />
                </Link>

                <button
                    type="button"
                    className="navbar-toggle"
                    onClick={() => setShowMenu(!showMenu)}
                    aria-label="Toggle menu"
                    aria-expanded={showMenu}
                >
                    ☰
                </button>

                <div className={`navbar-menu ${showMenu ? "open" : ""}`}>
                    <nav className="navbar-links" aria-label="Main">
                        <Link to="/">Home</Link>
                        <Link to="/blogs">Blogs</Link>

                        <div className="navbar-dropdown" onMouseLeave={() => setShowCategories(false)}>
                            <button
                                type="button"
                                className="navbar-dropdown-btn"
                                onClick={() => setShowCategories(!showCategories)}
                            >
                                Categories ▾
                            </button>

                            {showCategories && (
                                <div className="navbar-dropdown-menu">
                                    {categories.map((category) => (
                                        <Link key={category._id} to={`/category/${category.slug}`}>
                                            {category.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        <Link to="/about">About</Link>
                        <Link to="/contact">Contact</Link>
                    </nav>

                    <form className="navbar-search" onSubmit={handleSearch} role="search">
                        <input
                            type="text"
                            placeholder="Search blogs..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                        <button type="submit">Search</button>
                    </form>

                    <div className="navbar-auth">
                        {user ? (
                            <>
                                <Link to="/create-blog" className="navbar-create">Create Blog</Link>
                                <Link to="/my-blogs">My Blogs</Link>
                                {isStaff(user) && <Link to="/admin/dashboard">Dashboard</Link>}
                                {isStaff(user) && <Link to="/profile">Profile</Link>}

                                <span className="navbar-user">{user.name}</span>

                                <button type="button" className="navbar-logout" onClick={handleLogout}>
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login">Login</Link>
                                <Link to="/register" className="navbar-signup">Register</Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Navbar;
