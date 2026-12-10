const express = require("express");
const router = express.Router();

const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
} = require("../controller/projectController");
const authmiddleware = require("../middleware/authmiddle");

router.post("/", authmiddleware, createProject);
router.get("/", authmiddleware, getProjects);
router.get("/:id", authmiddleware, getProjectById);
router.patch("/:id", authmiddleware, updateProject);
router.put("/:id", authmiddleware, updateProject);
router.delete("/:id", authmiddleware, deleteProject);

module.exports = router;
