const mongoose = require("mongoose");
const Team = require("../model/team");
const Project = require("../model/project");
const User = require("../model/user");

const TEAM_POPULATE = [
    { path: "owner", select: "name email" },
    { path: "members", select: "name email" },
    { path: "invitations.user", select: "name email" },
    { path: "invitations.invitedBy", select: "name email" },
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createTeam = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Team name is required",
            });
        }

        const team = await Team.create({
            name: name.trim(),
            description: description ? description.trim() : "",
            owner: req.user.id,
            members: [req.user.id],
        });

        const populatedTeam = await Team.findById(team._id).populate(TEAM_POPULATE);

        return res.status(201).json({
            success: true,
            message: "Team created successfully",
            data: populatedTeam,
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

const getTeams = async (req, res, next) => {
    try {
        const [teams, invitedTeams] = await Promise.all([
            Team.find({ members: req.user.id })
                .populate(TEAM_POPULATE)
                .sort({ updatedAt: -1 }),
            Team.find({
                invitations: {
                    $elemMatch: { user: req.user.id, status: "pending" },
                },
            })
                .populate(TEAM_POPULATE)
                .sort({ updatedAt: -1 }),
        ]);

        const invitations = invitedTeams
            .map((team) => {
                const invite = team.invitations.find(
                    (inv) =>
                        inv.user &&
                        inv.user._id.equals(req.user.id) &&
                        inv.status === "pending"
                );
                if (!invite) return null;
                return {
                    _id: invite._id,
                    teamId: team._id,
                    teamName: team.name,
                    teamDescription: team.description,
                    memberCount: team.members.length,
                    owner: team.owner,
                    invitedBy: invite.invitedBy,
                    invitedAt: invite.invitedAt,
                };
            })
            .filter(Boolean);

        return res.status(200).json({
            success: true,
            message: "Teams fetched successfully",
            data: teams,
            invitations,
            currentUserId: req.user.id,
        });
    } catch (error) {
        next(error);
    }
};

const getTeamById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        const team = await Team.findOne({ _id: id, members: req.user.id }).populate(
            TEAM_POPULATE
        );

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Team fetched successfully",
            data: team,
        });
    } catch (error) {
        next(error);
    }
};

const updateTeam = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        const { name, description } = req.body;
        const updates = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Team name cannot be empty",
                });
            }
            updates.name = name.trim();
        }

        if (description !== undefined) {
            updates.description = typeof description === "string" ? description.trim() : "";
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update",
            });
        }

        const team = await Team.findById(id);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        if (!team.owner.equals(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "Only the team owner can edit team details",
            });
        }

        const updatedTeam = await Team.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        }).populate(TEAM_POPULATE);

        return res.status(200).json({
            success: true,
            message: "Team updated successfully",
            data: updatedTeam,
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

const deleteTeam = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        const team = await Team.findById(id);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        if (!team.owner.equals(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "Only the team owner can delete this team",
            });
        }

        await Project.deleteMany({ team: team._id });
        await Team.findByIdAndDelete(team._id);

        return res.status(200).json({
            success: true,
            message: "Team and its linked projects deleted successfully",
            data: { _id: id },
        });
    } catch (error) {
        next(error);
    }
};

const inviteToTeam = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { email } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        if (!email || typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Invitee email is required",
            });
        }

        const team = await Team.findById(id);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        if (!team.owner.equals(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "Only the team owner can invite members to this team",
            });
        }

        const cleanEmail = email.trim();
        const invitedUser = await User.findOne({
            email: new RegExp(`^${escapeRegex(cleanEmail)}$`, "i"),
        }).select("_id name email");

        if (!invitedUser) {
            return res.status(404).json({
                success: false,
                message: "No registered user found with that email",
            });
        }

        if (team.members.some((memberId) => memberId.equals(invitedUser._id))) {
            return res.status(400).json({
                success: false,
                message: "This user is already a member of the team",
            });
        }

        const existingInvite = team.invitations.find((inv) =>
            inv.user.equals(invitedUser._id)
        );

        if (existingInvite) {
            if (existingInvite.status === "pending") {
                return res.status(409).json({
                    success: false,
                    message: "An invitation is already pending for this user",
                });
            }
            existingInvite.status = "pending";
            existingInvite.invitedBy = req.user.id;
            existingInvite.invitedAt = new Date();
            existingInvite.email = invitedUser.email.toLowerCase();
        } else {
            team.invitations.push({
                user: invitedUser._id,
                email: invitedUser.email.toLowerCase(),
                invitedBy: req.user.id,
                status: "pending",
            });
        }

        await team.save();
        const populatedTeam = await Team.findById(team._id).populate(TEAM_POPULATE);

        return res.status(200).json({
            success: true,
            message: `Invitation sent to ${invitedUser.email}`,
            data: populatedTeam,
        });
    } catch (error) {
        next(error);
    }
};

const respondToInvite = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { action } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        if (!["accept", "decline"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Action must be 'accept' or 'decline'",
            });
        }

        const team = await Team.findById(id);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        const invite = team.invitations.find(
            (inv) => inv.user.equals(req.user.id) && inv.status === "pending"
        );

        if (!invite) {
            return res.status(404).json({
                success: false,
                message: "No pending invitation found for your account",
            });
        }

        if (action === "accept") {
            invite.status = "accepted";
            if (!team.members.some((memberId) => memberId.equals(req.user.id))) {
                team.members.push(req.user.id);
            }
        } else {
            invite.status = "declined";
        }

        await team.save();
        const populatedTeam = await Team.findById(team._id).populate(TEAM_POPULATE);

        return res.status(200).json({
            success: true,
            message:
                action === "accept"
                    ? "Invitation accepted! Team membership updated."
                    : "Invitation declined.",
            data: populatedTeam,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTeam,
    getTeams,
    getTeamById,
    updateTeam,
    deleteTeam,
    inviteToTeam,
    respondToInvite,
};
