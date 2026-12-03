import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Pagination from "../components/Pagination";
import PostGrid from "../components/PostGrid";
import Seo from "../components/Seo";
import usePosts from "../utils/usePosts";
import { apiRequest } from "../utils/helpers";
import { POSTS_PER_PAGE } from "../config";

function TagPage() {
    const { slug } = useParams();
    const [page, setPage] = useState(1);

    useEffect(() => {
        setPage(1);
    }, [slug]);
    const [tagName, setTagName] = useState(slug.replace(/-/g, " "));

    useEffect(() => {
        apiRequest("/tags")
            .then((tags) => {
                const tag = tags.find((item) => item.slug === slug);
                if (tag) setTagName(tag.name);
            })
            .catch(() => {});
    }, [slug]);

    const { blogs, totalPages, totalBlogs, loading, error } = usePosts({
        page,
        limit: POSTS_PER_PAGE,
        tag: slug
    });

    return (
        <div className="page-container">
            <Seo title={`#${tagName}`} description={`Articles tagged ${tagName}.`} />

            <nav className="breadcrumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link> / <Link to="/blogs">Articles</Link> / <strong>#{tagName}</strong>
            </nav>

            <header className="page-hero">
                <h1>#{tagName}</h1>
                <p>{totalBlogs} article{totalBlogs === 1 ? "" : "s"} with this tag</p>
            </header>

            <PostGrid blogs={blogs} loading={loading} error={error} emptyText="No articles use this tag yet." />

            <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={(newPage) => {
                    setPage(newPage);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                }}
            />
        </div>
    );
}

export default TagPage;
