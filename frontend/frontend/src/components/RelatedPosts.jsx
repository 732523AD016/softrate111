import BlogCard from "./BlogCard";

function RelatedPosts({ blogs }) {
    if (!blogs || blogs.length === 0) return null;

    return (
        <section className="related-section">
            <h2>Related Articles</h2>

            <div className="blog-grid">
                {blogs.map((blog) => (
                    <BlogCard key={blog._id} blog={blog} />
                ))}
            </div>
        </section>
    );
}

export default RelatedPosts;
