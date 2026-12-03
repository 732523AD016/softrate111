import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Pagination from "../components/Pagination";
import PostGrid from "../components/PostGrid";
import Seo from "../components/Seo";
import usePosts from "../utils/usePosts";
import useCategories from "../utils/useCategories";
import { POSTS_PER_PAGE } from "../config";

function CategoryPage() {
    const { slug } = useParams();
    const categories = useCategories();
    const [page, setPage] = useState(1);

    useEffect(() => {
        setPage(1);
    }, [slug]);

    const category = categories.find((item) => item.slug === slug);
    const name = category ? category.name : slug.replace(/-/g, " ");

    const { blogs, totalPages, totalBlogs, loading, error } = usePosts({
        page,
        limit: POSTS_PER_PAGE,
        category: slug
    });

    return (
        <div className="page-container">
            <Seo
                title={`${name} Articles`}
                description={category?.description || `Read the latest ${name} articles.`}
            />

            <nav className="breadcrumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link> / <Link to="/blogs">Articles</Link> / <strong>{name}</strong>
            </nav>

            <header className="page-hero">
                <h1>{name}</h1>
                <p>{category?.description || `Articles about ${name}.`}</p>
                <p>{totalBlogs} article{totalBlogs === 1 ? "" : "s"}</p>
            </header>

            <PostGrid
                blogs={blogs}
                loading={loading}
                error={error}
                emptyText="There are no articles in this category yet."
            />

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

export default CategoryPage;
