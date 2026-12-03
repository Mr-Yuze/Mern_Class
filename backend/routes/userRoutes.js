const express = require("express");
const router = express.Router();

const { getUser, getuserbyId } = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddle");
const authorizedrole = require("../middleware/rolemiddleware");


router.get("/getUsers",
    authmiddleware,
    authorizedrole("admin"),
    getUser
);

router.get("/getuserbyid",
    authmiddleware,
    getuserbyId
);

module.exports = router;
