import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../components/api";
import "./task.css";

const INITIAL_FORM = {
    title: "",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: "",
};

function Task() {
    const token = localStorage.getItem("token");

    const [tasks, setTasks] = useState([]);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(Boolean(token));
    const [submitting, setSubmitting] = useState(false);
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

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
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
                ...(formData.dueDate ? { dueDate: formData.dueDate } : {}),
            };

            const response = await API.post("/api/tasks", payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.data.success) {
                setTasks((prev) => [response.data.data, ...prev]);
                setFormData(INITIAL_FORM);
                setSuccessMsg("Task added successfully");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to add task");
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return null;
        return new Date(dateString).toLocaleDateString();
    };

    if (!token) {
        return (
            <div className="task-page">
                <div className="task-container">
                    <div className="task-card task-empty">
                        <h1 className="task-title">Tasks</h1>
                        <p className="task-subtitle">Please log in to add and view your tasks.</p>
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
            <div className="task-container">
                <header className="task-header">
                    <div>
                        <h1 className="task-title">My Tasks</h1>
                        <p className="task-subtitle">Add new tasks and keep track of your work.</p>
                    </div>
                    <span className="task-count-badge">
                        {tasks.length} {tasks.length === 1 ? "Task" : "Tasks"}
                    </span>
                </header>

                <div className="task-grid">
                    <section className="task-card">
                        <h2 className="task-section-title">Add Task</h2>

                        <form className="task-form" onSubmit={handleSubmit}>
                            {error && <div className="task-alert task-alert-error">{error}</div>}
                            {successMsg && <div className="task-alert task-alert-success">{successMsg}</div>}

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

                            <button type="submit" disabled={submitting} className="task-submit-btn">
                                {submitting ? "Adding..." : "Add Task"}
                            </button>
                        </form>
                    </section>

                    <section className="task-card">
                        <h2 className="task-section-title">Task List</h2>

                        {loading ? (
                            <div className="task-empty">Loading tasks...</div>
                        ) : tasks.length === 0 ? (
                            <div className="task-empty">No tasks yet. Add your first task using the form.</div>
                        ) : (
                            <div className="task-list">
                                {tasks.map((task) => (
                                    <article key={task._id} className="task-item">
                                        <div className="task-item-top">
                                            <h3 className="task-item-title">{task.title}</h3>
                                            <div className="task-badges">
                                                <span className={`task-badge priority-${task.priority}`}>
                                                    {task.priority}
                                                </span>
                                                <span className="task-badge status-badge">
                                                    {task.status}
                                                </span>
                                            </div>
                                        </div>

                                        {task.description && (
                                            <p className="task-item-desc">{task.description}</p>
                                        )}

                                        <div className="task-item-meta">
                                            {task.dueDate && (
                                                <span>Due: {formatDate(task.dueDate)}</span>
                                            )}
                                            {task.createdAt && (
                                                <span>Created: {formatDate(task.createdAt)}</span>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}

export default Task;
