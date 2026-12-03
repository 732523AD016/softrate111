import { useState } from "react";
import Seo from "../components/Seo";
import { useSettings } from "../context/SettingsContext";
import { apiRequest } from "../utils/helpers";

const sections = [
    {
        title: "Site & SEO",
        fields: [
            ["siteName", "Website name"],
            ["tagline", "Tagline", "Shown in the browser title of the home page"],
            ["defaultMetaDescription", "Default meta description", "Used when a page has no description of its own (max 170 characters)"]
        ]
    },
    {
        title: "Footer company details",
        fields: [
            ["companyName", "Company name"],
            ["aboutText", "About text (short, shown in the footer)"],
            ["aboutContent", "About page text", "Each new line becomes a paragraph on the About page"],
            ["address", "Address"],
            ["email", "Email"],
            ["phone", "Phone"]
        ]
    },
    {
        title: "Social media links",
        fields: [
            ["facebookUrl", "Facebook URL"],
            ["twitterUrl", "X / Twitter URL"],
            ["instagramUrl", "Instagram URL"],
            ["linkedinUrl", "LinkedIn URL"],
            ["youtubeUrl", "YouTube URL"]
        ]
    },
    {
        title: "Google tools",
        fields: [
            ["googleAnalyticsId", "Google Analytics ID", "Looks like G-XXXXXXXXXX. Leave empty to turn tracking off."],
            ["searchConsoleCode", "Search Console verification code", "Only the content=\"...\" value of the google-site-verification tag"]
        ]
    }
];

function AdminSettings() {
    const { settings, setSettings } = useSettings();
    const [form, setForm] = useState(settings);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    function handleChange(event) {
        setForm({ ...form, [event.target.name]: event.target.value });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setMessage("");
        setSaving(true);

        try {
            const saved = await apiRequest("/settings", { method: "PUT", body: form, auth: true });
            setSettings(saved);
            setMessage("Settings saved.");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="admin-simple-page">
            <Seo title="Site settings" noIndex />

            <h1>Site &amp; SEO Settings</h1>

            {message && <div className="admin-message success-message">{message}</div>}
            {error && <div className="admin-message error-message" role="alert">{error}</div>}

            <form className="settings-form" onSubmit={handleSubmit}>
                {sections.map((section) => (
                    <fieldset key={section.title} className="settings-card">
                        <legend>{section.title}</legend>

                        {section.fields.map(([name, label, hint]) => (
                            <label key={name}>
                                {label}
                                {name === "aboutContent" ? (
                                    <textarea name={name} rows={6} value={form[name] || ""} onChange={handleChange} />
                                ) : (
                                    <input type="text" name={name} value={form[name] || ""} onChange={handleChange} />
                                )}
                                {hint && <small>{hint}</small>}
                            </label>
                        ))}
                    </fieldset>
                ))}

                <button type="submit" className="admin-create-btn" disabled={saving}>
                    {saving ? "Saving..." : "Save settings"}
                </button>
            </form>
        </section>
    );
}

export default AdminSettings;
