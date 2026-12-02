const express = require("express");
const router = express.Router();

const { registerUser, loginUser, getUser } = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddle")
const authorizedrole = require("../middleware/rolemiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/getUsers", 
    authmiddleware,
    authorizedrole("admin"),
    getUser
)

module.exports = router;