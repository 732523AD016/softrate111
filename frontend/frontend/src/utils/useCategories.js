import { useEffect, useState } from "react";
import { apiRequest } from "./helpers";

function useCategories() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        apiRequest("/categories")
            .then(setCategories)
            .catch(() => setCategories([]));
    }, []);

    return categories;
}

export default useCategories;
