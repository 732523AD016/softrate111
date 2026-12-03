import { useEffect, useState } from "react";
import Seo from "../components/Seo";
import { apiRequest, formatDate, getUser } from "../utils/helpers";

function AdminUsers() {
    const currentUser = getUser();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        apiRequest("/admin/users", { auth: true })
            .then(setUsers)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    async function changeRole(user, role) {
        setError("");
        setMessage("");

        try {
            await apiRequest(`/admin/users/${user._id}/role`, { method: "PATCH", body: { role }, auth: true });
            setUsers(users.map((item) => (item._id === user._id ? { ...item, role } : item)));
            setMessage(`${user.name} is now ${role}.`);
        } catch (err) {
            setError(err.message);
        }
    }

    async function deleteUser(user) {
        if (!window.confirm(`Delete ${user.name}?`)) return;

        setError("");
        setMessage("");

        try {
            await apiRequest(`/admin/users/${user._id}`, { method: "DELETE", auth: true });
            setUsers(users.filter((item) => item._id !== user._id));
            setMessage("User deleted.");
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) return <p>Loading users...</p>;

    return (
        <section className="admin-simple-page">
            <Seo title="Manage users" noIndex />

            <h1>Manage Users</h1>
            <p className="admin-note">
                <strong>user</strong> can only read. <strong>editor</strong> can write and manage their own
                articles. <strong>admin</strong> can manage everything.
            </p>

            {message && <div className="admin-message success-message">{message}</div>}
            {error && <div className="admin-message error-message" role="alert">{error}</div>}

            <div className="admin-post-table-wrap">
                <table className="admin-post-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Joined</th>
                            <th>Role</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => {
                            const isMe = user._id === currentUser?._id;

                            return (
                                <tr key={user._id}>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{formatDate(user.createdAt)}</td>
                                    <td>
                                        <select
                                            value={user.role}
                                            disabled={isMe}
                                            onChange={(event) => changeRole(user, event.target.value)}
                                        >
                                            <option value="user">user</option>
                                            <option value="editor">editor</option>
                                            <option value="admin">admin</option>
                                        </select>
                                    </td>
                                    <td>
                                        {!isMe && (
                                            <button type="button" className="admin-delete-action" onClick={() => deleteUser(user)}>
                                                Delete
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default AdminUsers;
