import { Link, NavLink, Outlet } from "react-router-dom";
import SakuraEffect from "../../components/SakuraEffect";
import "./admin.css";

function Admin() {
    return (
        <div className="admin-page">
            <SakuraEffect />
            <div className="admin-container">
                <nav className="admin-navbar">
                    <div className="admin-brand">
                        <h2 className="admin-brand-title">Admin Panel</h2>
                        <p className="admin-brand-subtitle">Manage workspace users, tasks, and preferences</p>
                    </div>

                    <div className="admin-nav-links">
                        <NavLink
                            to="Adashboard"
                            className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}
                        >
                            Dashboard
                        </NavLink>
                        <NavLink
                            to="userdetails"
                            className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}
                        >
                            User Details
                        </NavLink>
                        <NavLink
                            to="settings"
                            className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}
                        >
                            Settings
                        </NavLink>
                        <Link to="/Task" className="admin-nav-cta">
                            Tasks
                        </Link>
                        <Link to="/Team" className="admin-nav-cta">
                            Teams
                        </Link>
                        <Link to="/Project" className="admin-nav-cta">
                            Projects
                        </Link>
                    </div>
                </nav>

                <Outlet />
            </div>
        </div>
    );
}

export default Admin;
