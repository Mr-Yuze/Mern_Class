const express = require("express");
const router = express.Router();

const { createTask, getTasks } = require("../controller/taskController");
const authmiddleware = require("../middleware/authmiddle");

router.post("/", authmiddleware, createTask);
router.get("/", authmiddleware, getTasks);

module.exports = router;
