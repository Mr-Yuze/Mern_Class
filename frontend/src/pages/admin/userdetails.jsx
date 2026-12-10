import { useEffect, useState } from "react";
import API from "../../components/api";
import "./admin.css";

function Details() {
    const token = localStorage.getItem("token");
    const [userdata, setUserdata] = useState([]);
    const [loading, setLoading] = useState(Boolean(token));
    const [error, setError] = useState("");

    useEffect(() => {
        if (!token) {
            return;
        }

        let isCancelled = false;

        const fetchUsers = async () => {
            try {
                const response = await API.get("/api/users/getusers", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (!isCancelled && response.data.success === true) {
                    setUserdata(response.data.data || []);
                }
            } catch (err) {
                if (!isCancelled) {
                    setError(err.response?.data?.message || "Failed to load users");
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        fetchUsers();

        return () => {
            isCancelled = true;
        };
    }, [token]);

    const handledelete = async (userID) => {
        try {
            const response = await API.delete(`/api/user/delete/${userID}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (response.data.success === true) {
                alert("User deleted");
                setUserdata((prev) => prev.filter((user) => user._id !== userID));
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete user");
        }
    };

    return (
        <section className="admin-card">
            <div className="admin-card-header">
                <div>
                    <h1 className="admin-title">User Details</h1>
                    <p className="admin-subtitle">Registered user accounts stored in MongoDB.</p>
                </div>
                <span className="admin-badge">
                    {userdata.length} {userdata.length === 1 ? "User" : "Users"}
                </span>
            </div>

            {error && <div className="admin-alert-error">{error}</div>}

            {loading ? (
                <div className="admin-empty">Loading users...</div>
            ) : userdata.length > 0 ? (
                <div className="admin-table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>User ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Age</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {userdata.map((user, index) => (
                                <tr key={user._id}>
                                    <td>{index + 1}</td>
                                    <td>
                                        <span className="admin-id-pill">{user._id}</span>
                                    </td>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.age}</td>
                                    <td>
                                        <button
                                            type="button"
                                            onClick={() => handledelete(user._id)}
                                            className="admin-delete-btn"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="admin-empty">No user data to display.</div>
            )}
        </section>
    );
}

export default Details;
