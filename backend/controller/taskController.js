const mongoose = require("mongoose");
const Task = require("../model/task");

const createTask = async (req, res, next) => {
    try {
        const { title, description, priority, status, dueDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required",
            });
        }

        const taskData = {
            title: title.trim(),
            description: description ? description.trim() : "",
            user: req.user.id,
        };

        if (priority) taskData.priority = priority;
        if (status) taskData.status = status;
        if (dueDate) {
            const parsedDate = new Date(dueDate);
            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid due date",
                });
            }
            taskData.dueDate = parsedDate;
        }

        const task = await Task.create(taskData);

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        next(error);
    }
};

const getTasks = async (req, res, next) => {
    try {
        const filter = { user: req.user.id };
        const { status } = req.query;

        if (status && status !== "all") {
            const allowedStatuses = ["pending", "in-progress", "completed"];
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid status filter",
                });
            }
            filter.status = status;
        }

        const tasks = await Task.find(filter).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Tasks fetched successfully",
            data: tasks,
        });
    } catch (error) {
        next(error);
    }
};

const getTaskById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID",
            });
        }

        const task = await Task.findOne({ _id: id, user: req.user.id });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task fetched successfully",
            data: task,
        });
    } catch (error) {
        next(error);
    }
};

const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID",
            });
        }

        const { title, description, priority, status, dueDate } = req.body;
        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Task title cannot be empty",
                });
            }
            updates.title = title.trim();
        }

        if (description !== undefined) {
            updates.description = typeof description === "string" ? description.trim() : "";
        }

        if (priority !== undefined) {
            updates.priority = priority;
        }

        if (status !== undefined) {
            updates.status = status;
        }

        if (dueDate !== undefined) {
            if (!dueDate) {
                updates.dueDate = null;
            } else {
                const parsedDate = new Date(dueDate);
                if (Number.isNaN(parsedDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid due date",
                    });
                }
                updates.dueDate = parsedDate;
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update",
            });
        }

        const updatedTask = await Task.findOneAndUpdate(
            { _id: id, user: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedTask) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: updatedTask,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        next(error);
    }
};

const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID",
            });
        }

        const deletedTask = await Task.findOneAndDelete({
            _id: id,
            user: req.user.id,
        });

        if (!deletedTask) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully",
            data: { _id: id },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
