import "../../styles/blog-details.css";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import RelatedPosts from "../components/RelatedPosts";
import Seo from "../components/Seo";
import ShareButtons from "../components/ShareButtons";
import TableOfContents from "../components/TableOfContents";
import { useSettings } from "../context/SettingsContext";
import {
    apiRequest,
    formatDate,
    getAuthorName,
    getImageUrl,
    getPostUrl,
    getUser,
    makeSlug
} from "../utils/helpers";

const TRUSTED_VIDEO_SITES = /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com)\//;

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "IMG") {
        node.setAttribute("loading", "lazy");
        node.setAttribute("decoding", "async");
    }

    if (node.tagName === "IFRAME" && !TRUSTED_VIDEO_SITES.test(node.getAttribute("src") || "")) {
        node.remove();
    }

    if (node.tagName === "A" && node.getAttribute("target") === "_blank") {
        node.setAttribute("rel", "noopener noreferrer");
    }
});

const SANITIZE_OPTIONS = {
    ADD_TAGS: ["iframe"],
    ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "scrolling", "target"]
};

function addHeadingIds(html) {
    const headings = [];
    const usedIds = [];

    const newHtml = html.replace(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi, (match, level, inner) => {
        const title = inner.replace(/<[^>]*>/g, "").trim();
        const baseId = makeSlug(title) || `section-${headings.length + 1}`;

        let id = baseId;
        let count = 1;

        while (usedIds.includes(id)) {
            id = `${baseId}-${count}`;
            count++;
        }

        usedIds.push(id);
        headings.push({ id, title, level: Number(level) });

        return `<h${level} id="${id}">${inner}</h${level}>`;
    });

    return { html: newHtml, headings };
}

function prepareContent(content) {
    const cleanHtml = DOMPurify.sanitize(content || "", SANITIZE_OPTIONS);

    return addHeadingIds(cleanHtml);
}

function buildArticleSchema(blog, authorName, siteName) {
    return {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.metaDescription || blog.excerpt,
        image: blog.image ? [getImageUrl(blog.image)] : undefined,
        datePublished: blog.publishAt,
        dateModified: blog.updatedAt,
        keywords: (blog.tags || []).join(", "),
        articleSection: blog.category,
        author: { "@type": "Person", name: authorName },
        publisher: { "@type": "Organization", name: siteName },
        mainEntityOfPage: window.location.href
    };
}

function BlogDetails() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { settings } = useSettings();
    const currentUser = getUser();

    const [blog, setBlog] = useState(null);
    const [related, setRelated] = useState([]);
    const [adjacent, setAdjacent] = useState({ previous: null, next: null });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [readingProgress, setReadingProgress] = useState(0);

    useEffect(() => {
        window.scrollTo(0, 0);
        loadArticle();
    }, [slug]);

    useEffect(() => {
        function updateProgress() {
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 100;
            setReadingProgress(Math.min(100, Math.max(0, progress)));
        }

        window.addEventListener("scroll", updateProgress, { passive: true });
        return () => window.removeEventListener("scroll", updateProgress);
    }, []);

    async function loadArticle() {
        setLoading(true);
        setError("");
        setRelated([]);
        setAdjacent({ previous: null, next: null });

        try {
            const article = await apiRequest(`/blogs/slug/${slug}`);
            setBlog(article);
            countView(article);

            if (article.slug && article.slug !== slug) {
                navigate(`/blog/${article.slug}`, { replace: true });
            }

            const [relatedData, adjacentData] = await Promise.all([
                apiRequest(`/blogs/related/${article._id}`),
                apiRequest(`/blogs/adjacent/${article._id}`)
            ]);

            setRelated(relatedData);
            setAdjacent(adjacentData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function countView(article) {
        const key = `viewed:${article._id}`;

        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "yes");

        try {
            const data = await apiRequest(`/blogs/${article._id}/view`, { method: "POST" });
            setBlog((old) => (old ? { ...old, views: data.views } : old));
        } catch (err) {
        }
    }

    async function handleDelete() {
        if (!window.confirm(`Delete "${blog.title}"? This cannot be undone.`)) return;

        try {
            await apiRequest(`/blogs/${blog._id}`, { method: "DELETE", auth: true });
            navigate("/blogs");
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) {
        return (
            <div className="blog-loading">
                <div className="loading-spinner"></div>
                <p>Loading article...</p>
            </div>
        );
    }

    if (error || !blog) {
        return (
            <div className="blog-error">
                <Seo title="Article not found" noIndex />
                <h2>Article Not Found</h2>
                <p>{error || "This article is unavailable."}</p>
                <Link to="/blogs" className="details-back-btn">Back to Blogs</Link>
            </div>
        );
    }

    const authorName = getAuthorName(blog.author, "Unknown Author");
    const authorPhoto = getImageUrl(blog.author?.photo);
    const content = prepareContent(blog.content);
    const canManage =
        currentUser &&
        (currentUser.role === "admin" || String(currentUser._id) === String(blog.author?._id));

    return (
        <div className="blog-details-page">
            <Seo
                title={blog.seoTitle || blog.title}
                description={blog.metaDescription || blog.excerpt}
                image={blog.image}
                type="article"
                schema={buildArticleSchema(blog, authorName, settings.siteName)}
            />

            <div className="reading-progress">
                <div className="reading-progress-bar" style={{ width: `${readingProgress}%` }}></div>
            </div>

            <section className="details-header">
                <Link to="/blogs" className="details-back-link">Back to Articles</Link>
                <Link to={`/category/${makeSlug(blog.category)}`} className="details-category">
                    {blog.category}
                </Link>

                <h1>{blog.title}</h1>

                {blog.excerpt && <p className="details-subtitle">{blog.excerpt}</p>}

                <div className="details-meta">
                    {authorPhoto ? (
                        <img className="details-author-avatar" src={authorPhoto} alt={authorName} width="40" height="40" />
                    ) : (
                        <div className="details-author-avatar">{authorName.charAt(0).toUpperCase()}</div>
                    )}

                    <div className="details-author-info">
                        <strong>{authorName}</strong>
                        <span>Author</span>
                    </div>

                    <span className="meta-divider"></span>
                    <span>{formatDate(blog.publishAt)}</span>
                    <span className="meta-divider"></span>
                    <span>{blog.readingTime || 1} min read</span>
                    <span className="meta-divider"></span>
                    <span>{blog.views} views</span>
                </div>

                {canManage && (
                    <div className="details-manage-actions">
                        <Link to={`/edit-blog/${blog._id}`} className="details-edit-btn">Edit Blog</Link>
                        <button type="button" className="details-delete-btn" onClick={handleDelete}>
                            Delete Blog
                        </button>
                    </div>
                )}
            </section>

            {blog.image && (
                <section className="details-featured-image">
                    <img src={getImageUrl(blog.image)} alt={blog.title} width="1200" height="600" decoding="async" />
                </section>
            )}

            <section className="details-layout">
                <aside className="details-sidebar">
                    <TableOfContents headings={content.headings} />
                </aside>

                <article className="details-content">
                    <div className="article-body">
                        <div
                            className="rich-blog-content"
                            dangerouslySetInnerHTML={{ __html: content.html }}
                        />
                    </div>

                    {blog.tags?.length > 0 && (
                        <div className="article-tags">
                            {blog.tags.map((tag) => (
                                <Link key={tag} to={`/tag/${makeSlug(tag)}`}>#{tag}</Link>
                            ))}
                        </div>
                    )}

                    <ShareButtons title={blog.title} slug={blog.slug} />

                    <div className="details-author-card">
                        {authorPhoto ? (
                            <img className="author-card-avatar" src={authorPhoto} alt={authorName} width="64" height="64" loading="lazy" />
                        ) : (
                            <div className="author-card-avatar">{authorName.charAt(0).toUpperCase()}</div>
                        )}

                        <div>
                            <span>WRITTEN BY</span>
                            <h3>{authorName}</h3>
                            <p>{blog.author?.bio || "Thanks for reading this article!"}</p>
                        </div>
                    </div>
                </article>
            </section>

            {(adjacent.previous || adjacent.next) && (
                <section className="details-navigation">
                    {adjacent.previous ? (
                        <Link to={getPostUrl(adjacent.previous)} className="article-nav-card">
                            <span>← PREVIOUS ARTICLE</span>
                            <h3>{adjacent.previous.title}</h3>
                        </Link>
                    ) : (
                        <div></div>
                    )}

                    {adjacent.next && (
                        <Link to={getPostUrl(adjacent.next)} className="article-nav-card next-article">
                            <span>NEXT ARTICLE →</span>
                            <h3>{adjacent.next.title}</h3>
                        </Link>
                    )}
                </section>
            )}

            <RelatedPosts blogs={related} />
        </div>
    );
}

export default BlogDetails;
