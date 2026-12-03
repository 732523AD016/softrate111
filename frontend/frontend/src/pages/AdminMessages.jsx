import { useEffect, useState } from "react";
import Seo from "../components/Seo";
import { apiRequest, formatDate } from "../utils/helpers";

function AdminMessages() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        apiRequest("/admin/messages", { auth: true })
            .then(setMessages)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    async function markAsRead(id) {
        try {
            await apiRequest(`/admin/messages/${id}/read`, { method: "PATCH", auth: true });
            setMessages(messages.map((item) => (item._id === id ? { ...item, isRead: true } : item)));
        } catch (err) {
            setError(err.message);
        }
    }

    async function deleteMessage(id) {
        if (!window.confirm("Delete this message?")) return;

        try {
            await apiRequest(`/admin/messages/${id}`, { method: "DELETE", auth: true });
            setMessages(messages.filter((item) => item._id !== id));
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <section className="admin-simple-page">
            <Seo title="Messages" noIndex />

            <h1>Contact Messages</h1>

            {error && <div className="admin-message error-message" role="alert">{error}</div>}

            {loading ? (
                <p>Loading messages...</p>
            ) : messages.length === 0 ? (
                <p className="admin-note">No messages yet.</p>
            ) : (
                <div className="message-list">
                    {messages.map((item) => (
                        <article key={item._id} className={`message-card ${item.isRead ? "" : "unread"}`}>
                            <header>
                                <div>
                                    <strong>{item.name}</strong>{" "}
                                    <a href={`mailto:${item.email}`}>{item.email}</a>
                                </div>
                                <small>{formatDate(item.createdAt)}</small>
                            </header>

                            {item.subject && <h3>{item.subject}</h3>}
                            <p>{item.message}</p>

                            <div className="admin-action-buttons">
                                {!item.isRead && (
                                    <button type="button" className="admin-edit-action" onClick={() => markAsRead(item._id)}>
                                        Mark as read
                                    </button>
                                )}
                                <button type="button" className="admin-delete-action" onClick={() => deleteMessage(item._id)}>
                                    Delete
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default AdminMessages;
