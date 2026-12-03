import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import { apiRequest, formatDate, getImageUrl, getPostUrl } from "../utils/helpers";

function MyBlogs() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadPosts();
    }, []);

    async function loadPosts() {
        try {
            const data = await apiRequest("/blogs/manage?limit=50", { auth: true });
            setPosts(data.posts);
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(post) {
        if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;

        try {
            await apiRequest(`/blogs/${post._id}`, { method: "DELETE", auth: true });
            await loadPosts();
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div className="page-container my-blogs-page">
            <Seo title="My Blogs" noIndex />

            <header className="page-hero">
                <h1>My Blogs</h1>
                <p>{posts.length} blog{posts.length === 1 ? "" : "s"} written by you</p>
                <Link to="/create-blog" className="btn-dark create-blog-link">+ Create Blog</Link>
            </header>

            {loading && <p className="list-message">Loading your blogs...</p>}
            {error && <p className="list-message error">{error}</p>}

            {!loading && !error && posts.length === 0 && (
                <p className="list-message">You have not created any blog yet. Click “Create Blog” to start.</p>
            )}

            <div className="my-blogs-list">
                {posts.map((post) => (
                    <article key={post._id} className="my-blog-row">
                        {post.image ? (
                            <img src={getImageUrl(post.image)} alt="" width="120" height="80" loading="lazy" />
                        ) : (
                            <div className="my-blog-no-image">No image</div>
                        )}

                        <div className="my-blog-info">
                            <h3>{post.title}</h3>
                            <small>
                                {post.category} · {formatDate(post.publishAt || post.createdAt)} ·{" "}
                                <span className={`my-blog-status ${post.status}`}>{post.status}</span>
                            </small>
                        </div>

                        <div className="blog-card-manage">
                            {post.status === "published" && (
                                <Link to={getPostUrl(post)} className="card-view-btn">Read</Link>
                            )}
                            <Link to={`/edit-blog/${post._id}`} className="card-edit-btn">Edit</Link>
                            <button type="button" className="card-delete-btn" onClick={() => handleDelete(post)}>
                                Delete
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}

export default MyBlogs;
