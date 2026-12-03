import { Link } from "react-router-dom";
import {
    apiRequest,
    getImageUrl,
    getPostUrl,
    getUser,
    formatDate,
    getAuthorName,
    makeSlug
} from "../utils/helpers";

function canManagePost(blog, user) {
    if (!user) return false;
    if (user.role === "admin") return true;

    return String(blog.author?._id || blog.author) === String(user._id);
}

function BlogCard({ blog, onDeleted }) {
    const imageUrl = getImageUrl(blog.image);
    const postUrl = getPostUrl(blog);
    const showManage = canManagePost(blog, getUser());

    async function handleDelete() {
        if (!window.confirm(`Delete "${blog.title}"? This cannot be undone.`)) return;

        try {
            await apiRequest(`/blogs/${blog._id}`, { method: "DELETE", auth: true });
            onDeleted();
        } catch (error) {
            window.alert(error.message);
        }
    }

    return (
        <article className="blog-card">
            <Link to={postUrl} className="blog-card-image">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={blog.title}
                        width="640"
                        height="400"
                        loading="lazy"
                        decoding="async"
                    />
                ) : (
                    <div className="blog-image-placeholder">No image</div>
                )}
            </Link>

            <div className="blog-card-content">
                <div className="blog-card-top">
                    {blog.category && (
                        <Link to={`/category/${makeSlug(blog.category)}`} className="category">
                            {blog.category}
                        </Link>
                    )}
                    <span>{blog.readingTime || 1} min read</span>
                </div>

                <h3>
                    <Link to={postUrl}>{blog.title}</Link>
                </h3>

                <p className="blog-excerpt">{blog.excerpt}</p>

                <div className="blog-card-footer">
                    <span>{getAuthorName(blog.author)}</span>
                    <span>{formatDate(blog.publishAt || blog.createdAt)}</span>
                </div>

                <div className="blog-card-actions">
                    <Link to={postUrl} className="read-more-link">Read more →</Link>

                    {showManage && (
                        <div className="blog-card-manage">
                            <Link to={`/edit-blog/${blog._id}`} className="card-edit-btn">Edit</Link>

                            {onDeleted && (
                                <button type="button" className="card-delete-btn" onClick={handleDelete}>
                                    Delete
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}

export default BlogCard;
