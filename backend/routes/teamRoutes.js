const express = require("express");
const router = express.Router();

const {
    createTeam,
    getTeams,
    getTeamById,
    updateTeam,
    deleteTeam,
    inviteToTeam,
    respondToInvite,
} = require("../controller/teamController");
const authmiddleware = require("../middleware/authmiddle");

router.post("/", authmiddleware, createTeam);
router.get("/", authmiddleware, getTeams);
router.get("/:id", authmiddleware, getTeamById);
router.patch("/:id", authmiddleware, updateTeam);
router.put("/:id", authmiddleware, updateTeam);
router.delete("/:id", authmiddleware, deleteTeam);
router.post("/:id/invite", authmiddleware, inviteToTeam);
router.post("/:id/respond", authmiddleware, respondToInvite);

module.exports = router;
