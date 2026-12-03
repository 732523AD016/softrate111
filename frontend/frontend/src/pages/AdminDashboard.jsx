import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import { apiRequest, formatDate, getAuthorName, getUser } from "../utils/helpers";

function StatCard({ icon, color, title, value }) {
    return (
        <div className="admin-stat-card">
            <div className={`stat-icon ${color}`}>{icon}</div>
            <div>
                <p>{title}</p>
                <h2>{value}</h2>
            </div>
        </div>
    );
}

function AdminDashboard() {
    const user = getUser();
    const [dashboard, setDashboard] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        apiRequest("/admin/dashboard", { auth: true })
            .then(setDashboard)
            .catch((err) => setError(err.message));
    }, []);

    if (error) return <div className="admin-error">{error}</div>;
    if (!dashboard) return <p>Loading dashboard...</p>;

    return (
        <>
            <Seo title="Dashboard" noIndex />

            <header className="admin-header">
                <div>
                    <p className="admin-subtitle">OVERVIEW</p>
                    <h1>Dashboard</h1>
                    <p>Welcome back, {user?.name}!</p>
                </div>
            </header>

            <section className="admin-stats">
                <StatCard icon="▤" color="purple" title="Total Posts" value={dashboard.totalPosts} />
                <StatCard icon="✓" color="green" title="Published" value={dashboard.publishedPosts} />
                <StatCard icon="✎" color="orange" title="Drafts" value={dashboard.draftPosts} />
                <StatCard icon="⏱" color="blue" title="Scheduled" value={dashboard.scheduledPosts} />
                {dashboard.unreadMessages !== undefined && (
                    <StatCard icon="✉" color="orange" title="Unread Messages" value={dashboard.unreadMessages} />
                )}
                {dashboard.totalUsers !== undefined && (
                    <StatCard icon="♙" color="pink" title="Users" value={dashboard.totalUsers} />
                )}
            </section>

            <section className="admin-content">
                <div className="admin-section-heading">
                    <div>
                        <h2>Recent Posts</h2>
                        <p>The latest articles created on your website.</p>
                    </div>
                    <Link to="/admin/posts" className="view-all-link">View All →</Link>
                </div>

                <div className="admin-post-table-wrap">
                    <table className="admin-post-table">
                        <thead>
                            <tr>
                                <th>Article Title</th>
                                <th>Author</th>
                                <th>Status</th>
                                <th>Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dashboard.recentPosts.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="admin-empty">No blog posts yet.</td>
                                </tr>
                            )}

                            {dashboard.recentPosts.map((post) => (
                                <tr key={post._id}>
                                    <td className="admin-post-title">{post.title}</td>
                                    <td>{getAuthorName(post.author)}</td>
                                    <td><span className={`admin-status ${post.status}`}>{post.status}</span></td>
                                    <td>{formatDate(post.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}

export default AdminDashboard;
