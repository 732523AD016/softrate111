import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BlogCard from "../components/BlogCard";
import Seo from "../components/Seo";
import { useSettings } from "../context/SettingsContext";
import useCategories from "../utils/useCategories";
import { apiRequest, getPostUrl, getUser, formatDate } from "../utils/helpers";

function SectionTitle({ title, linkText, linkTo }) {
    return (
        <div className="section-header">
            <h2>{title}</h2>
            {linkTo && <Link to={linkTo}>{linkText}</Link>}
        </div>
    );
}

function Home() {
    const { settings } = useSettings();
    const categories = useCategories();
    const user = getUser();
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState("");

    const [featured, setFeatured] = useState([]);
    const [latest, setLatest] = useState([]);
    const [trending, setTrending] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadHome();
    }, []);

    function handleSearch(event) {
        event.preventDefault();

        const text = searchText.trim();
        navigate(text ? `/blogs?search=${encodeURIComponent(text)}` : "/blogs");
    }

    async function loadHome() {
        setLoading(true);
        setError("");

        try {
            const [featuredData, latestData, trendingData] = await Promise.all([
                apiRequest("/blogs/featured?limit=3"),
                apiRequest("/blogs?limit=6"),
                apiRequest("/blogs/trending?limit=5")
            ]);

            setFeatured(featuredData);
            setLatest(latestData.blogs);
            setTrending(trendingData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="home-page">
            <Seo
                schema={{
                    "@context": "https://schema.org",
                    "@type": "WebSite",
                    name: settings.siteName,
                    url: window.location.origin
                }}
            />

            <section className="home-intro">
                <h1>{settings.tagline}</h1>
                <p>{settings.defaultMetaDescription}</p>

                <div className="home-intro-buttons">
                    <Link to="/blogs" className="btn-dark">Explore articles</Link>
                    <Link to={user ? "/create-blog" : "/login"} className="btn-light">
                        Create Blog
                    </Link>
                    {!user && <Link to="/register" className="btn-light">Join now</Link>}
                </div>
            </section>

            <form className="home-search" onSubmit={handleSearch} role="search">
                <input
                    type="search"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Search articles, for example React, Java or AI"
                    aria-label="Search articles"
                />
                <button type="submit" className="btn-dark">Search</button>
            </form>

            {categories.length > 0 && (
                <section className="home-categories" aria-label="Browse by category">
                    <h2>Browse by category</h2>

                    <div className="chip-row">
                        {categories.map((category) => (
                            <Link key={category._id} to={`/category/${category.slug}`} className="chip">
                                {category.name} <span className="chip-count">{category.postCount}</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {loading && <p className="list-message">Loading articles...</p>}

            {error && (
                <div className="list-message error">
                    <p>{error}. Please check that the server is running.</p>
                    <button type="button" className="btn-dark" onClick={loadHome}>Try again</button>
                </div>
            )}

            {!loading && !error && latest.length === 0 && (
                <p className="list-message">No articles have been published yet.</p>
            )}

            {featured.length > 0 && (
                <section className="home-section">
                    <SectionTitle title="Featured Articles" />
                    <div className="blog-grid">
                        {featured.map((blog) => (
                            <BlogCard key={blog._id} blog={blog} />
                        ))}
                    </div>
                </section>
            )}

            {latest.length > 0 && (
                <section className="home-section">
                    <SectionTitle title="Latest Articles" linkText="View all" linkTo="/blogs" />
                    <div className="blog-grid">
                        {latest.map((blog) => (
                            <BlogCard key={blog._id} blog={blog} />
                        ))}
                    </div>
                </section>
            )}

            {trending.length > 0 && (
                <section className="home-section">
                    <SectionTitle title="Trending Articles" />

                    <ol className="trending-list">
                        {trending.map((blog, index) => (
                            <li key={blog._id}>
                                <span className="trending-rank">{index + 1}</span>

                                <div>
                                    <Link to={getPostUrl(blog)}>{blog.title}</Link>
                                    <small>
                                        {blog.category} · {formatDate(blog.publishAt)} · {blog.views} views
                                    </small>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            )}
        </div>
    );
}

export default Home;
