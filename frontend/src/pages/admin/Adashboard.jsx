import { Link } from "react-router-dom";
import "./admin.css";

function AdminDashboard() {
    return (
        <section className="admin-card">
            <div className="admin-card-header">
                <div>
                    <h1 className="admin-title">Admin Dashboard</h1>
                    <p className="admin-subtitle">
                        Overview and quick access to admin controls.
                    </p>
                </div>
                <span className="admin-badge">Admin Access</span>
            </div>

            <div className="admin-grid">
                <article className="admin-subcard">
                    <div>
                        <h2 className="admin-subcard-title">User Details</h2>
                        <p className="admin-subcard-desc">
                            View registered users, inspect IDs, and manage accounts.
                        </p>
                    </div>
                    <Link to="/admin/userdetails" className="admin-btn-primary">
                        View Users
                    </Link>
                </article>

                <article className="admin-subcard">
                    <div>
                        <h2 className="admin-subcard-title">Task Workspace</h2>
                        <p className="admin-subcard-desc">
                            Create, update, filter, and complete tasks in Atlas.
                        </p>
                    </div>
                    <Link to="/Task" className="admin-btn-primary">
                        Open Tasks
                    </Link>
                </article>

                <article className="admin-subcard">
                    <div>
                        <h2 className="admin-subcard-title">Settings</h2>
                        <p className="admin-subcard-desc">
                            Configure workspace and admin panel preferences.
                        </p>
                    </div>
                    <Link to="/admin/settings" className="admin-btn-primary">
                        Open Settings
                    </Link>
                </article>
            </div>
        </section>
    );
}

export default AdminDashboard;
