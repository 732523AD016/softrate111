import { useEffect, useState } from "react";
import Seo from "./Seo";
import { apiRequest } from "../utils/helpers";

function TaxonomyManager({ title, path, hasDescription }) {
    const [items, setItems] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [editingId, setEditingId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadItems();
    }, [path]);

    async function loadItems() {
        try {
            setItems(await apiRequest(path));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function resetForm() {
        setName("");
        setDescription("");
        setEditingId("");
    }

    function startEdit(item) {
        setEditingId(item._id);
        setName(item.name);
        setDescription(item.description || "");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setMessage("");

        const body = hasDescription ? { name, description } : { name };

        try {
            await apiRequest(editingId ? `${path}/${editingId}` : path, {
                method: editingId ? "PUT" : "POST",
                body,
                auth: true
            });

            setMessage(editingId ? "Updated successfully." : "Added successfully.");
            resetForm();
            await loadItems();
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleDelete(item) {
        if (!window.confirm(`Delete "${item.name}"?`)) return;

        setError("");
        setMessage("");

        try {
            await apiRequest(`${path}/${item._id}`, { method: "DELETE", auth: true });
            setMessage("Deleted successfully.");
            await loadItems();
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <section className="admin-simple-page">
            <Seo title={title} noIndex />

            <h1>{title}</h1>

            {message && <div className="admin-message success-message">{message}</div>}
            {error && <div className="admin-message error-message" role="alert">{error}</div>}

            <form className="admin-inline-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                />

                {hasDescription && (
                    <input
                        type="text"
                        placeholder="Short description (optional)"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        maxLength={300}
                    />
                )}

                <button type="submit" className="admin-create-btn">
                    {editingId ? "Save changes" : "Add"}
                </button>

                {editingId && (
                    <button type="button" className="admin-view-action" onClick={resetForm}>
                        Cancel
                    </button>
                )}
            </form>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className="admin-post-table-wrap">
                    <table className="admin-post-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Slug</th>
                                {hasDescription && <th>Description</th>}
                                <th>Posts</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="admin-empty">Nothing added yet.</td>
                                </tr>
                            )}

                            {items.map((item) => (
                                <tr key={item._id}>
                                    <td>{item.name}</td>
                                    <td>{item.slug}</td>
                                    {hasDescription && <td>{item.description}</td>}
                                    <td>{item.postCount}</td>
                                    <td>
                                        <div className="admin-action-buttons">
                                            <button type="button" className="admin-edit-action" onClick={() => startEdit(item)}>
                                                Edit
                                            </button>
                                            <button type="button" className="admin-delete-action" onClick={() => handleDelete(item)}>
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

export default TaxonomyManager;
