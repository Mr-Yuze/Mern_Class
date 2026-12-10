import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../components/api";
import SakuraEffect from "../components/SakuraEffect";
import "./team.css";

const INITIAL_FORM = {
    name: "",
    description: "",
};

function Team() {
    const token = localStorage.getItem("token");

    const [teams, setTeams] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [currentUserId, setCurrentUserId] = useState("");
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [editingId, setEditingId] = useState(null);
    const [inviteEmails, setInviteEmails] = useState({});
    const [loading, setLoading] = useState(Boolean(token));
    const [submitting, setSubmitting] = useState(false);
    const [busyTeamId, setBusyTeamId] = useState(null);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    useEffect(() => {
        if (!token) {
            return;
        }

        let isCancelled = false;

        const loadTeams = async () => {
            try {
                const response = await API.get("/api/teams", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!isCancelled && response.data.success) {
                    setTeams(response.data.data || []);
                    setInvitations(response.data.invitations || []);
                    setCurrentUserId(String(response.data.currentUserId || ""));
                }
            } catch (err) {
                if (!isCancelled) {
                    setError(err.response?.data?.message || "Failed to load teams");
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        loadTeams();

        return () => {
            isCancelled = true;
        };
    }, [token]);

    const authHeaders = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setFormData(INITIAL_FORM);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            setError("Team name is required");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccessMsg("");

            const payload = {
                name: formData.name.trim(),
                description: formData.description.trim(),
            };

            if (editingId) {
                const response = await API.patch(`/api/teams/${editingId}`, payload, authHeaders);
                if (response.data.success) {
                    setTeams((prev) =>
                        prev.map((team) => (team._id === editingId ? response.data.data : team))
                    );
                    resetForm();
                    setSuccessMsg("Team updated successfully");
                }
            } else {
                const response = await API.post("/api/teams", payload, authHeaders);
                if (response.data.success) {
                    setTeams((prev) => [response.data.data, ...prev]);
                    resetForm();
                    setSuccessMsg("Team created! Now invite your teammates by email.");
                }
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    (editingId ? "Failed to update team" : "Failed to create team")
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleStartEdit = (team) => {
        setError("");
        setSuccessMsg("");
        setEditingId(team._id);
        setFormData({
            name: team.name || "",
            description: team.description || "",
        });
    };

    const handleDeleteTeam = async (teamId) => {
        try {
            setBusyTeamId(teamId);
            setError("");
            setSuccessMsg("");

            const response = await API.delete(`/api/teams/${teamId}`, authHeaders);
            if (response.data.success) {
                setTeams((prev) => prev.filter((t) => t._id !== teamId));
                if (editingId === teamId) {
                    resetForm();
                }
                setSuccessMsg(response.data.message || "Team deleted");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete team");
        } finally {
            setBusyTeamId(null);
        }
    };

    const handleInviteSubmit = async (e, teamId) => {
        e.preventDefault();
        const email = (inviteEmails[teamId] || "").trim();
        if (!email) {
            setError("Enter a teammate email address to invite");
            return;
        }

        try {
            setBusyTeamId(teamId);
            setError("");
            setSuccessMsg("");

            const response = await API.post(
                `/api/teams/${teamId}/invite`,
                { email },
                authHeaders
            );

            if (response.data.success) {
                setTeams((prev) =>
                    prev.map((team) => (team._id === teamId ? response.data.data : team))
                );
                setInviteEmails((prev) => ({ ...prev, [teamId]: "" }));
                setSuccessMsg(response.data.message || "Invitation sent");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send invitation");
        } finally {
            setBusyTeamId(null);
        }
    };

    const handleRespondInvite = async (teamId, action) => {
        try {
            setBusyTeamId(teamId);
            setError("");
            setSuccessMsg("");

            const response = await API.post(
                `/api/teams/${teamId}/respond`,
                { action },
                authHeaders
            );

            if (response.data.success) {
                setInvitations((prev) => prev.filter((inv) => inv.teamId !== teamId));
                if (action === "accept" && response.data.data) {
                    setTeams((prev) => [
                        response.data.data,
                        ...prev.filter((team) => team._id !== teamId),
                    ]);
                }
                setSuccessMsg(response.data.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to respond to invitation");
        } finally {
            setBusyTeamId(null);
        }
    };

    if (!token) {
        return (
            <div className="team-page">
                <SakuraEffect />
                <div className="team-container">
                    <div className="team-card team-empty">
                        <h1 className="team-title">Teams</h1>
                        <p className="team-subtitle">Please log in to create teams and manage invitations.</p>
                        <Link to="/" className="team-login-link">
                            Go to Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="team-page">
            <SakuraEffect />
            <div className="team-container">
                <header className="team-header">
                    <div>
                        <h1 className="team-title">Teams & Invitations</h1>
                        <p className="team-subtitle">
                            Create a team, invite teammates by email, and collaborate on projects together.
                        </p>
                    </div>

                    <div className="team-header-right">
                        <Link to="/Dashboard" className="team-nav-pill">
                            Dashboard
                        </Link>
                        <Link to="/Task" className="team-nav-pill">
                            Tasks
                        </Link>
                        <Link to="/Team" className="team-nav-pill active">
                            Teams ({teams.length})
                        </Link>
                        <Link to="/Project" className="team-nav-pill">
                            Projects
                        </Link>
                    </div>
                </header>

                {error && <div className="team-alert team-alert-error">{error}</div>}
                {successMsg && <div className="team-alert team-alert-success">{successMsg}</div>}

                {invitations.length > 0 && (
                    <section className="team-invites-banner">
                        <h2 className="team-section-title">
                            Pending Team Invitations ({invitations.length})
                        </h2>
                        <div className="team-invites-grid">
                            {invitations.map((inv) => {
                                const isBusy = busyTeamId === inv.teamId;
                                return (
                                    <div key={inv._id} className="team-invite-card">
                                        <div className="team-invite-info">
                                            <h3>{inv.teamName}</h3>
                                            <p>
                                                Invited by {inv.invitedBy?.name || inv.invitedBy?.email || "Teammate"} •{" "}
                                                {inv.memberCount}{" "}
                                                {inv.memberCount === 1 ? "member" : "members"}
                                            </p>
                                            {inv.teamDescription && <p>{inv.teamDescription}</p>}
                                        </div>
                                        <div className="team-invite-actions">
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleRespondInvite(inv.teamId, "accept")}
                                                className="team-action-btn team-action-accept"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleRespondInvite(inv.teamId, "decline")}
                                                className="team-action-btn team-action-delete"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                <div className="team-grid">
                    <section className="team-card">
                        <div className="team-section-header">
                            <h2 className="team-section-title">
                                {editingId ? "Edit Team" : "Create Team"}
                            </h2>
                        </div>

                        <form className="team-form" onSubmit={handleSubmit}>
                            <div className="team-field">
                                <label className="team-label" htmlFor="team-name">
                                    Team Name *
                                </label>
                                <input
                                    id="team-name"
                                    type="text"
                                    name="name"
                                    placeholder="e.g. Alpha Builders"
                                    value={formData.name}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                    className="team-input"
                                />
                            </div>

                            <div className="team-field">
                                <label className="team-label" htmlFor="team-description">
                                    Description
                                </label>
                                <textarea
                                    id="team-description"
                                    name="description"
                                    placeholder="What is this team working on? (optional)"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="team-textarea"
                                />
                            </div>

                            <div className="team-form-actions">
                                <button type="submit" disabled={submitting} className="team-submit-btn">
                                    {submitting
                                        ? editingId
                                            ? "Saving..."
                                            : "Creating..."
                                        : editingId
                                          ? "Save Changes"
                                          : "Create Team"}
                                </button>
                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        disabled={submitting}
                                        className="team-cancel-btn"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    <section className="team-card">
                        <div className="team-section-header">
                            <h2 className="team-section-title">Your Teams</h2>
                            <span className="team-count-badge">
                                {teams.length} {teams.length === 1 ? "Team" : "Teams"}
                            </span>
                        </div>

                        {loading ? (
                            <div className="team-empty">Loading teams...</div>
                        ) : teams.length === 0 ? (
                            <div className="team-empty">
                                No teams yet. Create a team on the left or accept an invitation above.
                            </div>
                        ) : (
                            <div className="team-list">
                                {teams.map((team) => {
                                    const isOwner = String(team.owner?._id || "") === currentUserId;
                                    const isBusy = busyTeamId === team._id;
                                    const pendingInvites = (team.invitations || []).filter(
                                        (inv) => inv.status === "pending"
                                    );

                                    return (
                                        <article
                                            key={team._id}
                                            className={`team-item ${
                                                editingId === team._id ? "team-item-editing" : ""
                                            }`}
                                        >
                                            <div className="team-item-top">
                                                <div>
                                                    <h3 className="team-item-title">{team.name}</h3>
                                                    {team.description && (
                                                        <p className="team-item-desc">{team.description}</p>
                                                    )}
                                                </div>
                                                <div className="team-badges">
                                                    <span className="team-badge">
                                                        {team.members?.length || 0}{" "}
                                                        {(team.members?.length || 0) === 1
                                                            ? "Member"
                                                            : "Members"}
                                                    </span>
                                                    {isOwner ? (
                                                        <span className="team-badge team-badge-owner">
                                                            Owner
                                                        </span>
                                                    ) : (
                                                        <span className="team-badge">Member</span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="team-chips-section">
                                                <span className="team-chips-label">Members</span>
                                                <div className="team-chips">
                                                    {(team.members || []).map((member) => {
                                                        const isTeamOwner =
                                                            String(member._id) ===
                                                            String(team.owner?._id || "");
                                                        return (
                                                            <span key={member._id} className="team-member-chip">
                                                                {member.name} ({member.email})
                                                                {isTeamOwner ? " • Owner" : ""}
                                                            </span>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {isOwner && pendingInvites.length > 0 && (
                                                <div className="team-chips-section">
                                                    <span className="team-chips-label">Pending Invites</span>
                                                    <div className="team-chips">
                                                        {pendingInvites.map((inv) => (
                                                            <span key={inv._id} className="team-invite-chip">
                                                                {inv.email} (Pending)
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {isOwner && (
                                                <form
                                                    className="team-invite-inline"
                                                    onSubmit={(e) => handleInviteSubmit(e, team._id)}
                                                >
                                                    <input
                                                        type="email"
                                                        placeholder="Invite teammate by email..."
                                                        value={inviteEmails[team._id] || ""}
                                                        onChange={(e) =>
                                                            setInviteEmails((prev) => ({
                                                                ...prev,
                                                                [team._id]: e.target.value,
                                                            }))
                                                        }
                                                        className="team-invite-input"
                                                        required
                                                    />
                                                    <button
                                                        type="submit"
                                                        disabled={isBusy}
                                                        className="team-invite-btn"
                                                    >
                                                        {isBusy ? "Sending..." : "Send Invite"}
                                                    </button>
                                                </form>
                                            )}

                                            <div className="team-item-bottom">
                                                <span className="team-id-pill">Team ID: {team._id}</span>

                                                <div className="team-item-actions">
                                                    <Link
                                                        to={`/Project?teamId=${team._id}`}
                                                        className="team-action-btn"
                                                    >
                                                        Projects
                                                    </Link>
                                                    {isOwner && (
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => handleStartEdit(team)}
                                                            className="team-action-btn"
                                                        >
                                                            Edit
                                                        </button>
                                                    )}
                                                    {isOwner && (
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => handleDeleteTeam(team._id)}
                                                            className="team-action-btn team-action-delete"
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}

export default Team;
