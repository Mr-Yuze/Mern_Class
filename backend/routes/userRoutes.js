const express = require("express");
const router = express.Router();

const { getUser, getuserbyId, updateuserprofile, uploadProfilePhoto, getProfilePhoto } = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddle");
const authorizedrole = require("../middleware/rolemiddleware");
const upload = require("../middleware/uploadimagemiddleware");


router.get("/getUsers",
    authmiddleware,
    authorizedrole("admin"),
    getUser
);

router.get("/getuserbyid",
    authmiddleware,
    getuserbyId
);

router.post(
  "/upload-profile-photo",
  authmiddleware,
  upload.single("profilePhoto"),
  uploadProfilePhoto
);


router.get(
  "/get-profile-photo",
  authmiddleware,
  getProfilePhoto
);

router.patch("/updateuserprofile",authmiddleware,authorizedrole("admin"),updateuserprofile)

module.exports = router;
