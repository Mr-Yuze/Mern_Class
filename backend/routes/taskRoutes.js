const express = require("express");
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
} = require("../controller/taskController");
const authmiddleware = require("../middleware/authmiddle");

router.post("/", authmiddleware, createTask);
router.get("/", authmiddleware, getTasks);
router.get("/:id", authmiddleware, getTaskById);
router.patch("/:id", authmiddleware, updateTask);
router.put("/:id", authmiddleware, updateTask);
router.delete("/:id", authmiddleware, deleteTask);

module.exports = router;
