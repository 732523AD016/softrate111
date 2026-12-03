import { useState } from "react";
import Seo from "../components/Seo";
import { useSettings } from "../context/SettingsContext";
import { apiRequest, isValidEmail } from "../utils/helpers";

const emptyForm = { name: "", email: "", subject: "", message: "", website: "" };

function Contact() {
    const { settings } = useSettings();

    const [formData, setFormData] = useState(emptyForm);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function handleChange(event) {
        setFormData({ ...formData, [event.target.name]: event.target.value });
    }

    function checkForm() {
        if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
            return "Please fill your name, email and message.";
        }

        if (!isValidEmail(formData.email)) return "Please enter a valid email address.";
        if (formData.message.trim().length < 10) return "Message must be at least 10 characters.";

        return "";
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSuccess("");

        const problem = checkForm();

        if (problem) {
            setError(problem);
            return;
        }

        try {
            setSending(true);
            setError("");

            const data = await apiRequest("/contact", { method: "POST", body: formData });

            setSuccess(data.message);
            setFormData(emptyForm);
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    }

    const hasDetails = settings.address || settings.email || settings.phone;

    return (
        <div className="page-container contact-page">
            <Seo title="Contact us" description={`Get in touch with ${settings.companyName}.`} />

            <header className="page-hero">
                <h1>Contact Us</h1>
                <p>Send us a message and we will get back to you.</p>
            </header>

            <div className="contact-layout">
                <form className="contact-form" onSubmit={handleSubmit} noValidate>
                    {error && <div className="create-message error-message" role="alert">{error}</div>}
                    {success && <div className="create-message success-message">{success}</div>}

                    <label>
                        Name
                        <input type="text" name="name" value={formData.name} onChange={handleChange} maxLength={80} />
                    </label>

                    <label>
                        Email
                        <input type="email" name="email" value={formData.email} onChange={handleChange} />
                    </label>

                    <label>
                        Subject (optional)
                        <input type="text" name="subject" value={formData.subject} onChange={handleChange} maxLength={120} />
                    </label>

                    <label>
                        Message
                        <textarea name="message" rows={6} value={formData.message} onChange={handleChange} maxLength={2000} />
                    </label>

                    <input
                        type="text"
                        name="website"
                        className="hidden-field"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        value={formData.website}
                        onChange={handleChange}
                    />

                    <button type="submit" className="btn-dark" disabled={sending}>
                        {sending ? "Sending..." : "Send message"}
                    </button>
                </form>

                <aside className="contact-details">
                    <h2>{settings.companyName}</h2>

                    {settings.address && <p>{settings.address}</p>}
                    {settings.email && <p><a href={`mailto:${settings.email}`}>{settings.email}</a></p>}
                    {settings.phone && <p><a href={`tel:${settings.phone}`}>{settings.phone}</a></p>}
                    {!hasDetails && <p>Contact details will appear here once the admin adds them.</p>}
                </aside>
            </div>
        </div>
    );
}

export default Contact;
