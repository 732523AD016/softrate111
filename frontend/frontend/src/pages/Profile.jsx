import { useEffect, useState } from "react";
import Seo from "../components/Seo";
import { apiRequest, checkImage, getImageUrl, getUser, saveLogin } from "../utils/helpers";

function Profile() {
    const [name, setName] = useState("");
    const [bio, setBio] = useState("");
    const [photo, setPhoto] = useState("");
    const [photoFile, setPhotoFile] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        apiRequest("/auth/profile", { auth: true })
            .then((user) => {
                setName(user.name);
                setBio(user.bio || "");
                setPhoto(getImageUrl(user.photo));
            })
            .catch((err) => setError(err.message));
    }, []);

    function handlePhoto(event) {
        const file = event.target.files[0];
        if (!file) return;

        const problem = checkImage(file);
        if (problem) return setError(problem);

        setError("");
        setPhotoFile(file);
        setPhoto(URL.createObjectURL(file));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setMessage("");
        setSaving(true);

        const formData = new FormData();
        formData.append("name", name);
        formData.append("bio", bio);
        if (photoFile) formData.append("photo", photoFile);

        try {
            const user = await apiRequest("/auth/profile", { method: "PUT", body: formData, auth: true });

            saveLogin({ ...getUser(), name: user.name, bio: user.bio, photo: user.photo });
            setMessage("Profile saved.");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="profile-page admin-simple-page">
            <Seo title="My profile" noIndex />

            <h1>My Author Profile</h1>

            {message && <div className="admin-message success-message">{message}</div>}
            {error && <div className="admin-message error-message" role="alert">{error}</div>}

            <form className="settings-card profile-form" onSubmit={handleSubmit}>
                <div className="profile-photo">
                    {photo ? <img src={photo} alt="Your profile" width="96" height="96" /> : <span>{name.charAt(0).toUpperCase()}</span>}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handlePhoto} />
                </div>

                <label>
                    Name
                    <input type="text" value={name} onChange={(event) => setName(event.target.value)} required />
                </label>

                <label>
                    Short bio
                    <textarea value={bio} onChange={(event) => setBio(event.target.value)} rows={4} maxLength={300} />
                    <small>{bio.length}/300 characters</small>
                </label>

                <button type="submit" className="admin-create-btn" disabled={saving}>
                    {saving ? "Saving..." : "Save profile"}
                </button>
            </form>
        </section>
    );
}

export default Profile;
