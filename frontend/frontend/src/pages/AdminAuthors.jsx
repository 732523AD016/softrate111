import { useEffect, useState } from "react";
import Seo from "../components/Seo";
import { apiRequest, checkImage, getImageUrl } from "../utils/helpers";

function AdminAuthors() {
    const [authors, setAuthors] = useState([]);
    const [editing, setEditing] = useState(null);
    const [name, setName] = useState("");
    const [bio, setBio] = useState("");
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadAuthors();
    }, []);

    async function loadAuthors() {
        try {
            setAuthors(await apiRequest("/admin/authors", { auth: true }));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function startEdit(author) {
        setEditing(author);
        setName(author.name);
        setBio(author.bio || "");
        setPhotoFile(null);
        setPhotoPreview(getImageUrl(author.photo));
        setError("");
        setMessage("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function cancelEdit() {
        setEditing(null);
        setPhotoFile(null);
    }

    function handlePhoto(event) {
        const file = event.target.files[0];
        if (!file) return;

        const problem = checkImage(file);
        if (problem) return setError(problem);

        setError("");
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setMessage("");

        const formData = new FormData();
        formData.append("name", name);
        formData.append("bio", bio);
        if (photoFile) formData.append("photo", photoFile);

        try {
            setSaving(true);
            await apiRequest(`/admin/authors/${editing._id}`, { method: "PUT", body: formData, auth: true });

            setMessage("Author updated.");
            cancelEdit();
            await loadAuthors();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="admin-simple-page">
            <Seo title="Authors" noIndex />

            <h1>Author Management</h1>
            <p className="admin-note">
                Authors are the users with the editor or admin role. Their name, bio and photo appear on every
                article they write.
            </p>

            {message && <div className="admin-message success-message">{message}</div>}
            {error && <div className="admin-message error-message" role="alert">{error}</div>}

            {editing && (
                <form className="settings-card profile-form" onSubmit={handleSubmit}>
                    <h2>Edit {editing.name}</h2>

                    <div className="profile-photo">
                        {photoPreview ? (
                            <img src={photoPreview} alt="" width="96" height="96" />
                        ) : (
                            <span>{name.charAt(0).toUpperCase()}</span>
                        )}
                        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handlePhoto} />
                    </div>

                    <label>
                        Name
                        <input type="text" value={name} onChange={(event) => setName(event.target.value)} required />
                    </label>

                    <label>
                        Bio
                        <textarea value={bio} onChange={(event) => setBio(event.target.value)} rows={3} maxLength={300} />
                        <small>{bio.length}/300 characters</small>
                    </label>

                    <div className="admin-inline-form">
                        <button type="submit" className="admin-create-btn" disabled={saving}>
                            {saving ? "Saving..." : "Save author"}
                        </button>
                        <button type="button" className="admin-view-action" onClick={cancelEdit}>Cancel</button>
                    </div>
                </form>
            )}

            {loading ? (
                <p>Loading authors...</p>
            ) : (
                <div className="admin-post-table-wrap">
                    <table className="admin-post-table">
                        <thead>
                            <tr>
                                <th>Author</th>
                                <th>Bio</th>
                                <th>Role</th>
                                <th>Posts</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {authors.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="admin-empty">
                                        No authors yet. Promote a user to editor in Manage Users.
                                    </td>
                                </tr>
                            )}

                            {authors.map((author) => (
                                <tr key={author._id}>
                                    <td>
                                        <div className="admin-article-cell">
                                            {author.photo ? (
                                                <img src={getImageUrl(author.photo)} alt="" loading="lazy" />
                                            ) : (
                                                <div className="admin-no-image">{author.name.charAt(0).toUpperCase()}</div>
                                            )}
                                            <div>
                                                <strong>{author.name}</strong>
                                                <small>{author.email}</small>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{author.bio || "-"}</td>
                                    <td>{author.role}</td>
                                    <td>{author.postCount}</td>
                                    <td>
                                        <div className="admin-action-buttons">
                                            <button type="button" className="admin-edit-action" onClick={() => startEdit(author)}>
                                                Edit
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

export default AdminAuthors;
