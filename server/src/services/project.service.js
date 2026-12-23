
import Project from "../models/project.js";
import Workspace from "../models/workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import ApiError from "../utils/ApiError.js";
import activityLogService from "./activityLog.service.js";

const createProject = async ({
    workspaceId,
    title,
    description,
    icon,
    color,
    createdBy,
}) => {
    if (!workspaceId) {
        throw new ApiError(400, "Workspace is required");
    }

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new ApiError(404, "Workspace not found");
    }

    const isOwner =
        workspace.owner.toString() === createdBy.toString();

    const member = await WorkspaceMember.findOne({
        workspace: workspaceId,
        user: createdBy,
    });

    if (!isOwner && !member) {
        throw new ApiError(
            403,
            "You are not a member of this workspace"
        );
    }

    const project = await Project.create({
        workspace: workspaceId,
        title,
        description,
        icon,
        color,
        createdBy,
    });

    await activityLogService.createLog({
        workspace: workspaceId,
        user: createdBy,
        action: "PROJECT_CREATED",
        entityType: "project",
        entityId: project._id,
        message: `Created project "${project.title}"`,
    });

    return project;
};

const getMyProjects = async (userId) => {
    const ownedWorkspaces = await Workspace.find({
        owner: userId,
        isArchived: false,
    }).select("_id");

    const memberships = await WorkspaceMember.find({
        user: userId,
    }).select("workspace");

    const workspaceIds = [
        ...new Set([
            ...ownedWorkspaces.map((item) =>
                item._id.toString()
            ),
            ...memberships.map((item) =>
                item.workspace.toString()
            ),
        ]),
    ];

    if (workspaceIds.length === 0) {
        return [];
    }

    return Project.find({
        workspace: { $in: workspaceIds },
        isArchived: false,
    })
        .populate("workspace", "title icon color")
        .sort({ createdAt: -1 });
};

const getWorkspaceProjects = async (workspaceId, userId) => {
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new ApiError(404, "Workspace not found");
    }

    const isOwner =
        workspace.owner.toString() === userId.toString();

    const member = await WorkspaceMember.findOne({
        workspace: workspaceId,
        user: userId,
    });

    if (!isOwner && !member) {
        throw new ApiError(
            403,
            "You are not a member of this workspace"
        );
    }

    return Project.find({
        workspace: workspaceId,
        isArchived: false,
    }).sort({ createdAt: -1 });
};

const getProjectById = async (projectId, userId) => {
    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const workspace = await Workspace.findById(
        project.workspace
    );

    if (!workspace) {
        throw new ApiError(404, "Workspace not found");
    }

    const isOwner =
        workspace.owner.toString() === userId.toString();

    const member = await WorkspaceMember.findOne({
        workspace: workspace._id,
        user: userId,
    });

    if (!isOwner && !member) {
        throw new ApiError(
            403,
            "You are not a member of this workspace"
        );
    }

    return project;
};

const updateProject = async (projectId, userId, updateData) => {
    const project = await getProjectById(projectId, userId);

    const allowedFields = [
        "title",
        "description",
        "icon",
        "color",
        "status",
    ];

    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            project[field] = updateData[field];
        }
    }

    await project.save();

    return project;
};

const deleteProject = async (projectId, userId) => {
    const project = await getProjectById(projectId, userId);

    await project.deleteOne();

    return true;
};

const archiveProject = async (projectId, userId) => {
    const project = await getProjectById(projectId, userId);

    project.isArchived = true;
    await project.save();

    return project;
};

const restoreProject = async (projectId, userId) => {
    const project = await getProjectById(projectId, userId);

    project.isArchived = false;
    await project.save();

    return project;
};

export default {
    createProject,
    getMyProjects,
    getWorkspaceProjects,
    getProjectById,
    updateProject,
    deleteProject,
    archiveProject,
    restoreProject,
};
