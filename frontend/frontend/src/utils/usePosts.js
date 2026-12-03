import { useEffect, useState } from "react";
import { apiRequest } from "./helpers";

function usePosts(params) {
    const [result, setResult] = useState({
        blogs: [],
        totalPages: 1,
        totalBlogs: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadCount, setReloadCount] = useState(0);

    const queryString = new URLSearchParams(
        Object.entries(params).filter(([, value]) => value)
    ).toString();

    useEffect(() => {
        let cancelled = false;

        setLoading(true);
        setError("");

        apiRequest(`/blogs?${queryString}`)
            .then((data) => {
                if (cancelled) return;

                const blogs = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.blogs)
                        ? data.blogs
                        : Array.isArray(data?.posts)
                            ? data.posts
                            : [];

                setResult({
                    blogs,
                    totalPages: Number(data?.totalPages) || 1,
                    totalBlogs: Number(data?.totalBlogs) || blogs.length
                });
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err.message || "Unable to load articles.");
                    setResult({
                        blogs: [],
                        totalPages: 1,
                        totalBlogs: 0
                    });
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [queryString, reloadCount]);

    function reload() {
        setReloadCount((count) => count + 1);
    }

    return { ...result, loading, error, reload };
}

export default usePosts;
