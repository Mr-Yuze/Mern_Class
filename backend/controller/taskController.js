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
        const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Tasks fetched successfully",
            data: tasks,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { createTask, getTasks };
