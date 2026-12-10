import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SakuraEffect from "../components/SakuraEffect";
import "./dashboard.css";

function Dashboard() {
    const location = useLocation();
    const userdata = location.state || null;
    const [val, setVal] = useState(0);

    return (
        <div className="dashboard-page">
            <SakuraEffect />
            <div className="dashboard-container">
                <header className="dashboard-header">
                    <div>
                        <h1 className="dashboard-title">Dashboard</h1>
                        <p className="dashboard-subtitle">
                            {userdata?.username
                                ? `Welcome back, ${userdata.username}`
                                : "Welcome to your workspace"}
                        </p>
                    </div>
                    <Link to="/Task" className="dashboard-primary-btn">
                        Go to Tasks
                    </Link>
                </header>

                <div className="dashboard-grid">
                    <section className="dashboard-card">
                        <div>
                            <h2 className="dashboard-card-title">My Tasks</h2>
                            <p className="dashboard-card-desc">
                                Create, update, filter by pending or completed status, and manage your daily tasks.
                            </p>
                        </div>
                        <Link to="/Task" className="dashboard-primary-btn">
                            Open Task Board
                        </Link>
                    </section>

                    <section className="dashboard-card">
                        <div>
                            <h2 className="dashboard-card-title">Teams & Invitations</h2>
                            <p className="dashboard-card-desc">
                                Form teams, invite collaborators by email, and accept team invitations.
                            </p>
                        </div>
                        <Link to="/Team" className="dashboard-primary-btn">
                            Manage Teams
                        </Link>
                    </section>

                    <section className="dashboard-card">
                        <div>
                            <h2 className="dashboard-card-title">Team Projects</h2>
                            <p className="dashboard-card-desc">
                                Create and track projects connected directly to your teams.
                            </p>
                        </div>
                        <Link to="/Project" className="dashboard-primary-btn">
                            Open Projects
                        </Link>
                    </section>

                    <section className="dashboard-card">
                        <div>
                            <h2 className="dashboard-card-title">Account & Login</h2>
                            <p className="dashboard-card-desc">
                                Review your workspace or switch back to the login screen anytime.
                            </p>
                        </div>
                        <Link to="/" className="dashboard-secondary-btn">
                            Switch Account
                        </Link>
                    </section>
                </div>

                <div className="hidden p-7 bg-white/25 backdrop-blur-xl border border-white/45 rounded-3xl shadow-lg items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-semibold">Quick Counter</h2>
                        <p className="text-sm text-[#7C6453]">Current value: {val}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setVal(val + 1)}
                        className="px-5 py-2.5 rounded-2xl bg-white/45 border border-white/65 font-semibold text-[#5B4636] shadow hover:bg-white/70 transition cursor-pointer"
                    >
                        Increment ({val})
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
