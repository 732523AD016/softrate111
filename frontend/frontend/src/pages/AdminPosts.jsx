import "../../styles/admin-posts.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination";
import Seo from "../components/Seo";
import useCategories from "../utils/useCategories";
import {
    apiRequest,
    formatDate,
    getAuthorName,
    getImageUrl,
    getPostUrl,
    getUser
} from "../utils/helpers";

const tabs = [
    ["all", "All Posts"],
    ["published", "Published"],
    ["draft", "Drafts"],
    ["scheduled", "Scheduled"],
    ["featured", "Featured"]
];

const countKeys = { all: "all", published: "published", draft: "drafts", scheduled: "scheduled", featured: "featured" };

function PostRow({ post, isAdmin, onFeature, onPublish, onDelete }) {
    return (
        <tr>
            <td>
                <div className="admin-article-cell">
                    {post.image ? (
                        <img src={getImageUrl(post.image)} alt="" loading="lazy" />
                    ) : (
                        <div className="admin-no-image">✦</div>
                    )}
                    <div>
                        <strong>{post.title}</strong>
                        <small>By {getAuthorName(post.author)}</small>
                    </div>
                </div>
            </td>

            <td>{post.category}</td>

            <td>
                <span className={`admin-status ${post.status}`}>{post.status}</span>
                {post.status === "scheduled" && (
                    <small className="admin-schedule-date">
                        {new Date(post.publishAt).toLocaleString("en-IN")}
                    </small>
                )}
            </td>

            <td>{formatDate(post.publishAt)}</td>

            <td>
                {isAdmin ? (
                    <button
                        type="button"
                        className={`featured-toggle ${post.isFeatured ? "selected" : ""}`}
                        onClick={() => onFeature(post)}
                    >
                        {post.isFeatured ? "Featured" : "Feature"}
                    </button>
                ) : (
                    post.isFeatured ? "Yes" : "-"
                )}
            </td>

            <td>
                <div className="admin-action-buttons">
                    {post.status === "published" && (
                        <Link to={getPostUrl(post)} className="admin-view-action">View</Link>
                    )}
                    <Link to={`/edit-blog/${post._id}`} className="admin-edit-action">Edit</Link>

                    {post.status !== "scheduled" && (
                        <button type="button" className="admin-publish-action" onClick={() => onPublish(post)}>
                            {post.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                    )}

                    <button type="button" className="admin-delete-action" onClick={() => onDelete(post)}>
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    );
}

function AdminPosts() {
    const isAdmin = getUser()?.role === "admin";
    const categories = useCategories();

    const [data, setData] = useState({ posts: [], totalPages: 1, totalPosts: 0, counts: {} });
    const [tab, setTab] = useState("all");
    const [search, setSearch] = useState("");
    const [searchText, setSearchText] = useState("");
    const [category, setCategory] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadPosts();
    }, [tab, search, category, page]);

    async function loadPosts() {
        const params = new URLSearchParams({ page, limit: 10 });

        if (tab === "featured") params.set("featured", "true");
        else if (tab !== "all") params.set("status", tab);
        if (search) params.set("search", search);
        if (category) params.set("category", category);

        try {
            setData(await apiRequest(`/blogs/manage?${params}`, { auth: true }));
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function runAction(action, successMessage) {
        setMessage("");
        setError("");

        try {
            await action();
            setMessage(successMessage);
            await loadPosts();
        } catch (err) {
            setError(err.message);
        }
    }

    function handlePublish(post) {
        const status = post.status === "published" ? "draft" : "published";

        runAction(
            () => apiRequest(`/blogs/${post._id}`, { method: "PUT", body: { status }, auth: true }),
            status === "published" ? "Post published" : "Post moved to drafts"
        );
    }

    function handleFeature(post) {
        runAction(
            () => apiRequest(`/admin/posts/${post._id}/featured`, { method: "PATCH", auth: true }),
            "Featured status updated"
        );
    }

    function handleDelete(post) {
        if (!window.confirm(`Delete "${post.title}"?`)) return;

        runAction(
            () => apiRequest(`/blogs/${post._id}`, { method: "DELETE", auth: true }),
            "Post deleted"
        );
    }

    function changeFilter(setter, value) {
        setter(value);
        setPage(1);
    }

    return (
        <section className="admin-posts-page">
            <Seo title="Manage posts" noIndex />

            <div className="admin-posts-header">
                <div>
                    <span className="admin-eyebrow">CONTENT MANAGEMENT</span>
                    <h1>Manage your Posts</h1>
                    <p>{isAdmin ? "All articles on the website." : "Your articles."}</p>
                </div>

                <Link to="/create-blog" className="admin-create-btn">Create New Post</Link>
            </div>

            {message && <div className="admin-message success-message">{message}</div>}
            {error && <div className="admin-message error-message" role="alert">{error}</div>}

            <div className="admin-posts-panel">
                <div className="admin-post-tabs">
                    {tabs.map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            className={tab === key ? "active" : ""}
                            onClick={() => changeFilter(setTab, key)}
                        >
                            {label}
                            <span>{data.counts[countKeys[key]] ?? 0}</span>
                        </button>
                    ))}
                </div>

                <div className="admin-post-filters">
                    <form
                        className="admin-search-box"
                        onSubmit={(event) => {
                            event.preventDefault();
                            changeFilter(setSearch, searchText.trim());
                        }}
                    >
                        <input
                            type="text"
                            placeholder="Search posts by title..."
                            value={searchText}
                            onChange={(event) => setSearchText(event.target.value)}
                        />
                    </form>

                    <select value={category} onChange={(event) => changeFilter(setCategory, event.target.value)}>
                        <option value="">All Categories</option>
                        {categories.map((item) => (
                            <option key={item._id} value={item.name}>{item.name}</option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <p className="admin-empty">Loading posts...</p>
                ) : data.posts.length === 0 ? (
                    <div className="admin-empty-state">
                        <h3>No posts found</h3>
                        <p>Try changing your search or filter.</p>
                    </div>
                ) : (
                    <div className="admin-post-table-wrap">
                        <table className="admin-post-table">
                            <thead>
                                <tr>
                                    <th>Article</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Publish date</th>
                                    <th>Featured</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.posts.map((post) => (
                                    <PostRow
                                        key={post._id}
                                        post={post}
                                        isAdmin={isAdmin}
                                        onFeature={handleFeature}
                                        onPublish={handlePublish}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />

                <div className="admin-posts-footer">
                    {data.totalPosts} post{data.totalPosts === 1 ? "" : "s"}
                    <button type="button" onClick={loadPosts}>Refresh</button>
                </div>
            </div>
        </section>
    );
}

export default AdminPosts;
