import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import API from "../components/api";
import SakuraEffect from "../components/SakuraEffect";
import "./project.css";

const INITIAL_FORM = {
    name: "",
    description: "",
    teamId: "",
    priority: "medium",
    status: "active",
    deadline: "",
};

const STATUS_FILTERS = [
    { key: "all", label: "All" },
    { key: "planning", label: "Planning" },
    { key: "active", label: "Active" },
    { key: "on-hold", label: "On Hold" },
    { key: "completed", label: "Completed" },
];

function Project() {
    const token = localStorage.getItem("token");
    const [searchParams] = useSearchParams();
    const initialTeamParam = searchParams.get("teamId") || "";

    const [projects, setProjects] = useState([]);
    const [teams, setTeams] = useState([]);
    const [formData, setFormData] = useState({
        ...INITIAL_FORM,
        teamId: initialTeamParam,
    });
    const [editingId, setEditingId] = useState(null);
    const [teamFilter, setTeamFilter] = useState(initialTeamParam || "all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(Boolean(token));
    const [submitting, setSubmitting] = useState(false);
    const [busyProjectId, setBusyProjectId] = useState(null);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    useEffect(() => {
        if (!token) {
            return;
        }

        let isCancelled = false;

        const loadProjects = async () => {
            try {
                const response = await API.get("/api/projects", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!isCancelled && response.data.success) {
                    const loadedTeams = response.data.teams || [];
                    setProjects(response.data.data || []);
                    setTeams(loadedTeams);
                    setFormData((prev) => ({
                        ...prev,
                        teamId:
                            prev.teamId && loadedTeams.some((t) => t._id === prev.teamId)
                                ? prev.teamId
                                : loadedTeams[0]?._id || "",
                    }));
                }
            } catch (err) {
                if (!isCancelled) {
                    setError(err.response?.data?.message || "Failed to load projects");
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        loadProjects();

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
        setFormData({
            ...INITIAL_FORM,
            teamId:
                teamFilter !== "all"
                    ? teamFilter
                    : teams[0]?._id || "",
        });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            setError("Project name is required");
            return;
        }
        if (!formData.teamId) {
            setError("Please select a team for this project");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccessMsg("");

            const payload = {
                name: formData.name.trim(),
                description: formData.description.trim(),
                teamId: formData.teamId,
                priority: formData.priority,
                status: formData.status,
                deadline: formData.deadline || null,
            };

            if (editingId) {
                const response = await API.patch(
                    `/api/projects/${editingId}`,
                    payload,
                    authHeaders
                );
                if (response.data.success) {
                    setProjects((prev) =>
                        prev.map((item) => (item._id === editingId ? response.data.data : item))
                    );
                    resetForm();
                    setSuccessMsg("Project updated successfully");
                }
            } else {
                const createPayload = { ...payload };
                if (!createPayload.deadline) delete createPayload.deadline;

                const response = await API.post("/api/projects", createPayload, authHeaders);
                if (response.data.success) {
                    setProjects((prev) => [response.data.data, ...prev]);
                    resetForm();
                    setSuccessMsg("Project created and linked to team");
                }
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    (editingId ? "Failed to update project" : "Failed to create project")
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleStartEdit = (project) => {
        setError("");
        setSuccessMsg("");
        setEditingId(project._id);
        setFormData({
            name: project.name || "",
            description: project.description || "",
            teamId: project.team?._id || "",
            priority: project.priority || "medium",
            status: project.status || "active",
            deadline: project.deadline
                ? new Date(project.deadline).toISOString().split("T")[0]
                : "",
        });
    };

    const handleToggleComplete = async (project) => {
        const nextStatus = project.status === "completed" ? "active" : "completed";
        try {
            setBusyProjectId(project._id);
            setError("");
            setSuccessMsg("");

            const response = await API.patch(
                `/api/projects/${project._id}`,
                { status: nextStatus },
                authHeaders
            );

            if (response.data.success) {
                setProjects((prev) =>
                    prev.map((item) => (item._id === project._id ? response.data.data : item))
                );
                setSuccessMsg(`Project marked as ${nextStatus}`);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update project status");
        } finally {
            setBusyProjectId(null);
        }
    };

    const handleDelete = async (projectId) => {
        try {
            setBusyProjectId(projectId);
            setError("");
            setSuccessMsg("");

            const response = await API.delete(`/api/projects/${projectId}`, authHeaders);
            if (response.data.success) {
                setProjects((prev) => prev.filter((item) => item._id !== projectId));
                if (editingId === projectId) {
                    resetForm();
                }
                setSuccessMsg("Project deleted successfully");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete project");
        } finally {
            setBusyProjectId(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return null;
        return new Date(dateString).toLocaleDateString();
    };

    const teamFilteredProjects =
        teamFilter === "all"
            ? projects
            : projects.filter((p) => p.team?._id === teamFilter);

    const statusCounts = {
        all: teamFilteredProjects.length,
        planning: teamFilteredProjects.filter((p) => p.status === "planning").length,
        active: teamFilteredProjects.filter((p) => p.status === "active").length,
        "on-hold": teamFilteredProjects.filter((p) => p.status === "on-hold").length,
        completed: teamFilteredProjects.filter((p) => p.status === "completed").length,
    };

    const visibleProjects =
        statusFilter === "all"
            ? teamFilteredProjects
            : teamFilteredProjects.filter((p) => p.status === statusFilter);

    if (!token) {
        return (
            <div className="project-page">
                <SakuraEffect />
                <div className="project-container">
                    <div className="project-card project-empty">
                        <h1 className="project-title">Team Projects</h1>
                        <p className="project-subtitle">Please log in to manage team projects.</p>
                        <Link to="/" className="project-cta-link">
                            Go to Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="project-page">
            <SakuraEffect />
            <div className="project-container">
                <header className="project-header">
                    <div>
                        <h1 className="project-title">Team Projects</h1>
                        <p className="project-subtitle">
                            Create and manage projects connected directly to your teams.
                        </p>
                    </div>

                    <div className="project-header-right">
                        <Link to="/Dashboard" className="project-nav-pill">
                            Dashboard
                        </Link>
                        <Link to="/Task" className="project-nav-pill">
                            Tasks
                        </Link>
                        <Link to="/Team" className="project-nav-pill">
                            Teams ({teams.length})
                        </Link>
                        <Link to="/Project" className="project-nav-pill active">
                            Projects ({projects.length})
                        </Link>
                    </div>
                </header>

                {error && <div className="project-alert project-alert-error">{error}</div>}
                {successMsg && <div className="project-alert project-alert-success">{successMsg}</div>}

                <div className="project-grid">
                    <section className="project-card">
                        <h2 className="project-section-title">
                            {editingId ? "Edit Project" : "New Project"}
                        </h2>

                        {!loading && teams.length === 0 ? (
                            <div className="project-no-team-box">
                                <p>
                                    You are not part of any team yet. Create a team or accept an invite
                                    first to link a project.
                                </p>
                                <Link to="/Team" className="project-cta-link">
                                    Go to Teams
                                </Link>
                            </div>
                        ) : (
                            <form className="project-form" onSubmit={handleSubmit}>
                                <div className="project-field">
                                    <label className="project-label" htmlFor="project-name">
                                        Project Name *
                                    </label>
                                    <input
                                        id="project-name"
                                        type="text"
                                        name="name"
                                        placeholder="e.g. Q4 Mobile App Launch"
                                        value={formData.name}
                                        onChange={handleChange}
                                        maxLength={120}
                                        required
                                        className="project-input"
                                    />
                                </div>

                                <div className="project-field">
                                    <label className="project-label" htmlFor="project-team">
                                        Assigned Team *
                                    </label>
                                    <select
                                        id="project-team"
                                        name="teamId"
                                        value={formData.teamId}
                                        onChange={handleChange}
                                        required
                                        className="project-select"
                                    >
                                        <option value="" disabled>
                                            Select a team
                                        </option>
                                        {teams.map((team) => (
                                            <option key={team._id} value={team._id}>
                                                {team.name} ({team.members?.length || 0} members)
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="project-field">
                                    <label className="project-label" htmlFor="project-description">
                                        Description
                                    </label>
                                    <textarea
                                        id="project-description"
                                        name="description"
                                        placeholder="Describe project goals or deliverables (optional)"
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="project-textarea"
                                    />
                                </div>

                                <div className="project-row">
                                    <div className="project-field">
                                        <label className="project-label" htmlFor="project-priority">
                                            Priority
                                        </label>
                                        <select
                                            id="project-priority"
                                            name="priority"
                                            value={formData.priority}
                                            onChange={handleChange}
                                            className="project-select"
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                        </select>
                                    </div>

                                    <div className="project-field">
                                        <label className="project-label" htmlFor="project-status">
                                            Status
                                        </label>
                                        <select
                                            id="project-status"
                                            name="status"
                                            value={formData.status}
                                            onChange={handleChange}
                                            className="project-select"
                                        >
                                            <option value="planning">Planning</option>
                                            <option value="active">Active</option>
                                            <option value="on-hold">On Hold</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="project-field">
                                    <label className="project-label" htmlFor="project-deadline">
                                        Deadline
                                    </label>
                                    <input
                                        id="project-deadline"
                                        type="date"
                                        name="deadline"
                                        value={formData.deadline}
                                        onChange={handleChange}
                                        className="project-input"
                                    />
                                </div>

                                <div className="project-form-actions">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="project-submit-btn"
                                    >
                                        {submitting
                                            ? editingId
                                                ? "Saving..."
                                                : "Creating..."
                                            : editingId
                                              ? "Save Changes"
                                              : "Create Project"}
                                    </button>
                                    {editingId && (
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            disabled={submitting}
                                            className="project-cancel-btn"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        )}
                    </section>

                    <section className="project-card">
                        <div className="project-list-header">
                            <div className="project-list-top-row">
                                <h2 className="project-section-title">Project List</h2>

                                <select
                                    aria-label="Filter by team"
                                    value={teamFilter}
                                    onChange={(e) => setTeamFilter(e.target.value)}
                                    className="project-team-filter"
                                >
                                    <option value="all">All Teams ({teams.length})</option>
                                    {teams.map((team) => (
                                        <option key={team._id} value={team._id}>
                                            Team: {team.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div
                                className="project-filter-tabs"
                                role="tablist"
                                aria-label="Project status filter"
                            >
                                {STATUS_FILTERS.map((option) => (
                                    <button
                                        key={option.key}
                                        type="button"
                                        role="tab"
                                        aria-selected={statusFilter === option.key}
                                        onClick={() => setStatusFilter(option.key)}
                                        className={`project-filter-tab ${
                                            statusFilter === option.key ? "active" : ""
                                        }`}
                                    >
                                        {option.label} ({statusCounts[option.key]})
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div className="project-empty">Loading projects...</div>
                        ) : visibleProjects.length === 0 ? (
                            <div className="project-empty">
                                {projects.length === 0
                                    ? "No projects yet. Select a team and create your first project."
                                    : "No projects match the selected team or status filter."}
                            </div>
                        ) : (
                            <div className="project-list">
                                {visibleProjects.map((project) => {
                                    const isBusy = busyProjectId === project._id;
                                    const isCompleted = project.status === "completed";
                                    const isEditing = editingId === project._id;

                                    return (
                                        <article
                                            key={project._id}
                                            className={`project-item ${
                                                isCompleted ? "project-item-completed" : ""
                                            } ${isEditing ? "project-item-editing" : ""}`}
                                        >
                                            <div className="project-item-top">
                                                <h3 className="project-item-title">{project.name}</h3>
                                                <div className="project-badges">
                                                    <span
                                                        className={`project-badge priority-${project.priority}`}
                                                    >
                                                        {project.priority}
                                                    </span>
                                                    <span
                                                        className={`project-badge pstatus-${project.status}`}
                                                    >
                                                        {project.status}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="project-team-strip">
                                                <span className="project-team-name">
                                                    Team: {project.team?.name || "Unknown Team"}
                                                </span>
                                                {project.team?._id && (
                                                    <span className="project-id-pill">
                                                        Team ID: {project.team._id}
                                                    </span>
                                                )}
                                                {project.team?.members && (
                                                    <span>
                                                        ({project.team.members.length}{" "}
                                                        {project.team.members.length === 1
                                                            ? "member"
                                                            : "members"}
                                                        )
                                                    </span>
                                                )}
                                            </div>

                                            {project.description && (
                                                <p className="project-item-desc">{project.description}</p>
                                            )}

                                            <div className="project-item-bottom">
                                                <div className="project-item-meta">
                                                    <span className="project-id-pill">
                                                        Project ID: {project._id}
                                                    </span>
                                                    {project.createdBy?.name && (
                                                        <span>By: {project.createdBy.name}</span>
                                                    )}
                                                    {project.deadline && (
                                                        <span>Due: {formatDate(project.deadline)}</span>
                                                    )}
                                                </div>

                                                <div className="project-item-actions">
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleToggleComplete(project)}
                                                        className="project-action-btn project-action-complete"
                                                    >
                                                        {isCompleted ? "Reopen" : "Complete"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleStartEdit(project)}
                                                        className="project-action-btn"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleDelete(project._id)}
                                                        className="project-action-btn project-action-delete"
                                                    >
                                                        Delete
                                                    </button>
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

export default Project;
