import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../components/api";
import SakuraEffect from "../components/SakuraEffect";
import "./task.css";

const INITIAL_FORM = {
    title: "",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: "",
};

const FILTER_OPTIONS = [
    { key: "all", label: "All Tasks" },
    { key: "pending", label: "Pending" },
    { key: "in-progress", label: "In Progress" },
    { key: "completed", label: "Completed" },
];

function Task() {
    const token = localStorage.getItem("token");

    const [tasks, setTasks] = useState([]);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [editingId, setEditingId] = useState(null);
    const [activeFilter, setActiveFilter] = useState("all");
    const [loading, setLoading] = useState(Boolean(token));
    const [submitting, setSubmitting] = useState(false);
    const [busyTaskId, setBusyTaskId] = useState(null);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    useEffect(() => {
        if (!token) {
            return;
        }

        let isCancelled = false;

        const loadTasks = async () => {
            try {
                const response = await API.get("/api/tasks", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!isCancelled && response.data.success) {
                    setTasks(response.data.data || []);
                }
            } catch (err) {
                if (!isCancelled) {
                    setError(err.response?.data?.message || "Failed to load tasks");
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        loadTasks();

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
        if (!formData.title.trim()) {
            setError("Task title is required");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccessMsg("");

            const payload = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                priority: formData.priority,
                status: formData.status,
                dueDate: formData.dueDate || null,
            };

            if (editingId) {
                const response = await API.patch(`/api/tasks/${editingId}`, payload, authHeaders);
                if (response.data.success) {
                    setTasks((prev) =>
                        prev.map((item) => (item._id === editingId ? response.data.data : item))
                    );
                    resetForm();
                    setSuccessMsg("Task updated successfully");
                }
            } else {
                const createPayload = { ...payload };
                if (!createPayload.dueDate) delete createPayload.dueDate;

                const response = await API.post("/api/tasks", createPayload, authHeaders);
                if (response.data.success) {
                    setTasks((prev) => [response.data.data, ...prev]);
                    resetForm();
                    setSuccessMsg("Task added successfully");
                }
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    (editingId ? "Failed to update task" : "Failed to add task")
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleStartEdit = (task) => {
        setError("");
        setSuccessMsg("");
        setEditingId(task._id);
        setFormData({
            title: task.title || "",
            description: task.description || "",
            priority: task.priority || "medium",
            status: task.status || "pending",
            dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "",
        });
    };

    const handleToggleStatus = async (task) => {
        const nextStatus = task.status === "completed" ? "pending" : "completed";
        try {
            setBusyTaskId(task._id);
            setError("");
            setSuccessMsg("");

            const response = await API.patch(
                `/api/tasks/${task._id}`,
                { status: nextStatus },
                authHeaders
            );

            if (response.data.success) {
                setTasks((prev) =>
                    prev.map((item) => (item._id === task._id ? response.data.data : item))
                );
                setSuccessMsg(`Task marked as ${nextStatus}`);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update task status");
        } finally {
            setBusyTaskId(null);
        }
    };

    const handleDelete = async (taskId) => {
        try {
            setBusyTaskId(taskId);
            setError("");
            setSuccessMsg("");

            const response = await API.delete(`/api/tasks/${taskId}`, authHeaders);

            if (response.data.success) {
                setTasks((prev) => prev.filter((item) => item._id !== taskId));
                if (editingId === taskId) {
                    resetForm();
                }
                setSuccessMsg("Task deleted successfully");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete task");
        } finally {
            setBusyTaskId(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return null;
        return new Date(dateString).toLocaleDateString();
    };

    const counts = {
        all: tasks.length,
        pending: tasks.filter((t) => t.status === "pending").length,
        "in-progress": tasks.filter((t) => t.status === "in-progress").length,
        completed: tasks.filter((t) => t.status === "completed").length,
    };

    const filteredTasks =
        activeFilter === "all"
            ? tasks
            : tasks.filter((task) => task.status === activeFilter);

    if (!token) {
        return (
            <div className="task-page">
                <SakuraEffect />
                <div className="task-container">
                    <div className="task-card task-empty">
                        <h1 className="task-title">Tasks</h1>
                        <p className="task-subtitle">Please log in to manage your tasks.</p>
                        <Link to="/" className="task-login-link">
                            Go to Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="task-page">
            <SakuraEffect />
            <div className="task-container">
                <header className="task-header">
                    <div>
                        <h1 className="task-title">My Tasks</h1>
                        <p className="task-subtitle">Create, filter, update, and complete your tasks.</p>
                    </div>
                    <div className="task-header-stats">
                        <Link to="/Dashboard" className="task-nav-pill">
                            Dashboard
                        </Link>
                        <Link to="/Task" className="task-nav-pill active">
                            Tasks ({counts.all})
                        </Link>
                        <Link to="/Team" className="task-nav-pill">
                            Teams
                        </Link>
                        <Link to="/Project" className="task-nav-pill">
                            Projects
                        </Link>
                        <span className="task-count-badge">Pending: {counts.pending}</span>
                        <span className="task-count-badge">Completed: {counts.completed}</span>
                    </div>
                </header>

                {error && <div className="task-alert task-alert-error">{error}</div>}
                {successMsg && <div className="task-alert task-alert-success">{successMsg}</div>}

                <div className="task-grid">
                    <section className="task-card">
                        <h2 className="task-section-title">
                            {editingId ? "Edit Task" : "Add Task"}
                        </h2>

                        <form className="task-form" onSubmit={handleSubmit}>

                            <div className="task-field">
                                <label className="task-label" htmlFor="task-title">
                                    Title *
                                </label>
                                <input
                                    id="task-title"
                                    type="text"
                                    name="title"
                                    placeholder="e.g. Finish API integration"
                                    value={formData.title}
                                    onChange={handleChange}
                                    maxLength={120}
                                    required
                                    className="task-input"
                                />
                            </div>

                            <div className="task-field">
                                <label className="task-label" htmlFor="task-description">
                                    Description
                                </label>
                                <textarea
                                    id="task-description"
                                    name="description"
                                    placeholder="Add task details (optional)"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="task-textarea"
                                />
                            </div>

                            <div className="task-row">
                                <div className="task-field">
                                    <label className="task-label" htmlFor="task-priority">
                                        Priority
                                    </label>
                                    <select
                                        id="task-priority"
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleChange}
                                        className="task-select"
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>

                                <div className="task-field">
                                    <label className="task-label" htmlFor="task-status">
                                        Status
                                    </label>
                                    <select
                                        id="task-status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className="task-select"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                            </div>

                            <div className="task-field">
                                <label className="task-label" htmlFor="task-dueDate">
                                    Due Date
                                </label>
                                <input
                                    id="task-dueDate"
                                    type="date"
                                    name="dueDate"
                                    value={formData.dueDate}
                                    onChange={handleChange}
                                    className="task-input"
                                />
                            </div>

                            <div className="task-form-actions">
                                <button type="submit" disabled={submitting} className="task-submit-btn">
                                    {submitting
                                        ? editingId
                                            ? "Saving..."
                                            : "Adding..."
                                        : editingId
                                          ? "Save Changes"
                                          : "Add Task"}
                                </button>
                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        disabled={submitting}
                                        className="task-cancel-btn"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    <section className="task-card">
                        <div className="task-list-header">
                            <h2 className="task-section-title">Task List</h2>

                            <div className="task-filter-tabs" role="tablist" aria-label="Task status filter">
                                {FILTER_OPTIONS.map((option) => (
                                    <button
                                        key={option.key}
                                        type="button"
                                        role="tab"
                                        aria-selected={activeFilter === option.key}
                                        onClick={() => setActiveFilter(option.key)}
                                        className={`task-filter-tab ${
                                            activeFilter === option.key ? "active" : ""
                                        }`}
                                    >
                                        {option.label} ({counts[option.key]})
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div className="task-empty">Loading tasks...</div>
                        ) : filteredTasks.length === 0 ? (
                            <div className="task-empty">
                                {tasks.length === 0
                                    ? "No tasks yet. Add your first task using the form."
                                    : `No ${activeFilter} tasks found.`}
                            </div>
                        ) : (
                            <div className="task-list">
                                {filteredTasks.map((task) => {
                                    const isBusy = busyTaskId === task._id;
                                    const isCompleted = task.status === "completed";
                                    const isEditing = editingId === task._id;

                                    return (
                                        <article
                                            key={task._id}
                                            className={`task-item ${
                                                isCompleted ? "task-item-completed" : ""
                                            } ${isEditing ? "task-item-editing" : ""}`}
                                        >
                                            <div className="task-item-top">
                                                <h3 className="task-item-title">{task.title}</h3>
                                                <div className="task-badges">
                                                    <span className={`task-badge priority-${task.priority}`}>
                                                        {task.priority}
                                                    </span>
                                                    <span className={`task-badge status-${task.status}`}>
                                                        {task.status}
                                                    </span>
                                                </div>
                                            </div>

                                            {task.description && (
                                                <p className="task-item-desc">{task.description}</p>
                                            )}

                                            <div className="task-item-bottom">
                                                <div className="task-item-meta">
                                                    <span className="task-item-id">ID: {task._id}</span>
                                                    {task.dueDate && (
                                                        <span>Due: {formatDate(task.dueDate)}</span>
                                                    )}
                                                    {task.createdAt && (
                                                        <span>Created: {formatDate(task.createdAt)}</span>
                                                    )}
                                                </div>

                                                <div className="task-item-actions">
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleToggleStatus(task)}
                                                        className="task-action-btn task-action-complete"
                                                    >
                                                        {isCompleted ? "Reopen" : "Complete"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleStartEdit(task)}
                                                        className="task-action-btn"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleDelete(task._id)}
                                                        className="task-action-btn task-action-delete"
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

export default Task;
