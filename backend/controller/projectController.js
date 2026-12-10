const mongoose = require("mongoose");
const Project = require("../model/project");
const Team = require("../model/team");

const PROJECT_POPULATE = [
    {
        path: "team",
        select: "name owner members",
        populate: { path: "members", select: "name email" },
    },
    { path: "createdBy", select: "name email" },
];

const createProject = async (req, res, next) => {
    try {
        const { name, description, status, priority, deadline, teamId } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required",
            });
        }

        if (!teamId || !mongoose.Types.ObjectId.isValid(teamId)) {
            return res.status(400).json({
                success: false,
                message: "Valid teamId is required",
            });
        }

        const team = await Team.findOne({ _id: teamId, members: req.user.id });

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found or you are not a member of this team",
            });
        }

        const projectData = {
            name: name.trim(),
            description: description ? description.trim() : "",
            team: team._id,
            createdBy: req.user.id,
        };

        if (status) projectData.status = status;
        if (priority) projectData.priority = priority;
        if (deadline) {
            const parsedDate = new Date(deadline);
            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid deadline date",
                });
            }
            projectData.deadline = parsedDate;
        }

        const project = await Project.create(projectData);
        const populatedProject = await Project.findById(project._id).populate(
            PROJECT_POPULATE
        );

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: populatedProject,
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

const getProjects = async (req, res, next) => {
    try {
        const userTeams = await Team.find({ members: req.user.id })
            .select("name description owner members")
            .populate("members", "name email")
            .sort({ updatedAt: -1 });

        const teamIds = userTeams.map((t) => t._id);
        const filter = { team: { $in: teamIds } };

        const { teamId, status } = req.query;

        if (teamId && teamId !== "all") {
            if (!mongoose.Types.ObjectId.isValid(teamId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid teamId filter",
                });
            }
            const belongsToTeam = teamIds.some((id) => id.equals(teamId));
            if (!belongsToTeam) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have access to this team's projects",
                });
            }
            filter.team = teamId;
        }

        if (status && status !== "all") {
            const allowedStatuses = ["planning", "active", "on-hold", "completed"];
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid status filter",
                });
            }
            filter.status = status;
        }

        const projects = await Project.find(filter)
            .populate(PROJECT_POPULATE)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Projects fetched successfully",
            data: projects,
            teams: userTeams,
        });
    } catch (error) {
        next(error);
    }
};

const getProjectById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
        }

        const project = await Project.findById(id).populate(PROJECT_POPULATE);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const hasAccess =
            project.team &&
            project.team.members.some((member) => member._id.equals(req.user.id));

        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You do not have access to this project",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project fetched successfully",
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

const updateProject = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
        }

        const existingProject = await Project.findById(id);

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const currentTeam = await Team.findOne({
            _id: existingProject.team,
            members: req.user.id,
        });

        if (!currentTeam) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to update this project",
            });
        }

        const { name, description, status, priority, deadline, teamId } = req.body;
        const updates = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Project name cannot be empty",
                });
            }
            updates.name = name.trim();
        }

        if (description !== undefined) {
            updates.description = typeof description === "string" ? description.trim() : "";
        }

        if (status !== undefined) {
            updates.status = status;
        }

        if (priority !== undefined) {
            updates.priority = priority;
        }

        if (deadline !== undefined) {
            if (!deadline) {
                updates.deadline = null;
            } else {
                const parsedDate = new Date(deadline);
                if (Number.isNaN(parsedDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid deadline date",
                    });
                }
                updates.deadline = parsedDate;
            }
        }

        if (teamId !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(teamId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid teamId",
                });
            }
            const nextTeam = await Team.findOne({ _id: teamId, members: req.user.id });
            if (!nextTeam) {
                return res.status(403).json({
                    success: false,
                    message: "Target team not found or access denied",
                });
            }
            updates.team = nextTeam._id;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update",
            });
        }

        const updatedProject = await Project.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        }).populate(PROJECT_POPULATE);

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: updatedProject,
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

const deleteProject = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
        }

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const team = await Team.findOne({ _id: project.team, members: req.user.id });

        if (!team) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to delete this project",
            });
        }

        await Project.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully",
            data: { _id: id },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
};
