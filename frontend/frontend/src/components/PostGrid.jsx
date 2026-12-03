import BlogCard from "./BlogCard";

function PostGrid({ blogs, loading, error, emptyText = "No articles found.", onDeleted }) {
    const safeBlogs = Array.isArray(blogs) ? blogs : [];

    if (loading) return <p className="list-message">Loading articles...</p>;
    if (error) return <p className="list-message error">{error}</p>;
    if (safeBlogs.length === 0) {
        return <p className="list-message">{emptyText}</p>;
    }

    return (
        <div className="blog-grid">
            {safeBlogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} onDeleted={onDeleted} />
            ))}
        </div>
    );
}

export default PostGrid;
