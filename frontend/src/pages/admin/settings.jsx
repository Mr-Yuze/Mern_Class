import "./admin.css";

function Settings() {
    return (
        <section className="admin-card">
            <div className="admin-card-header">
                <div>
                    <h1 className="admin-title">Admin Settings</h1>
                    <p className="admin-subtitle">Manage panel preferences and configuration.</p>
                </div>
                <span className="admin-badge">Configuration</span>
            </div>
            <div className="admin-empty">Settings options will appear here.</div>
        </section>
    );
}

export default Settings;
