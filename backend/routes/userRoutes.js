const express = require("express");
const router = express.Router();

const { getUser, getuserbyId, updateuserprofile } = require("../controller/userController");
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

router.patch("/updateuserprofile",authmiddleware,authorizedrole("admin"),updateuserprofile)

module.exports = router;
