import { Link, useSearchParams } from "react-router-dom";
import Pagination from "../components/Pagination";
import PostGrid from "../components/PostGrid";
import Seo from "../components/Seo";
import usePosts from "../utils/usePosts";
import useCategories from "../utils/useCategories";
import { POSTS_PER_PAGE } from "../config";
import { getUser } from "../utils/helpers";

function BlogList() {
    const [searchParams, setSearchParams] = useSearchParams();
    const categories = useCategories();

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const page = parseInt(searchParams.get("page")) || 1;

    const user = getUser();

    const { blogs, totalPages, totalBlogs, loading, error, reload } = usePosts({
        page,
        limit: POSTS_PER_PAGE,
        search,
        category
    });

    function updateParams(changes) {
        const next = Object.fromEntries(searchParams);
        Object.assign(next, changes);

        const cleaned = Object.fromEntries(Object.entries(next).filter(([, value]) => value));
        setSearchParams(cleaned);
    }

    function handleSearch(event) {
        event.preventDefault();
        const text = new FormData(event.target).get("search").trim();
        updateParams({ search: text, page: "" });
    }

    function changePage(newPage) {
        updateParams({ page: String(newPage) });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    return (
        <div className="page-container">
            <Seo
                title={search ? `Search: ${search}` : "All Articles"}
                description="Browse all published articles."
            />

            <header className="page-hero">
                <h1>{search ? `Results for “${search}”` : "All Articles"}</h1>
                <p>{totalBlogs} article{totalBlogs === 1 ? "" : "s"} found</p>

                <Link to={user ? "/create-blog" : "/login"} className="btn-dark create-blog-link">
                    + Create Blog
                </Link>

                <form className="list-search" onSubmit={handleSearch} role="search" key={search}>
                    <input
                        type="text"
                        name="search"
                        defaultValue={search}
                        placeholder="Search articles by title or keyword..."
                    />
                    <button type="submit" className="btn-dark">Search</button>
                    {search && (
                        <button type="button" className="btn-light" onClick={() => updateParams({ search: "", page: "" })}>
                            Clear
                        </button>
                    )}
                </form>
            </header>

            <div className="chip-row">
                <button
                    type="button"
                    className={category ? "chip" : "chip active"}
                    onClick={() => updateParams({ category: "", page: "" })}
                >
                    All
                </button>

                {categories.map((item) => (
                    <button
                        key={item._id}
                        type="button"
                        className={category === item.slug ? "chip active" : "chip"}
                        onClick={() => updateParams({ category: item.slug, page: "" })}
                    >
                        {item.name}
                    </button>
                ))}
            </div>

            <PostGrid
                blogs={blogs}
                loading={loading}
                error={error}
                emptyText="No articles match your search. Try another keyword or category."
                onDeleted={reload}
            />

            <Pagination page={page} totalPages={totalPages} onPageChange={changePage} />
        </div>
    );
}

export default BlogList;
