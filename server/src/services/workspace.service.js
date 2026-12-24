import Workspace from "../models/workspace.js";
import ApiError from "../utils/ApiError.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import activityLogService from "./activityLog.service.js";
const createWorkspace = async ({
    owner,
    title,
    description,
    icon,
    color,
    visibility,
}) => {

    const workspace = await Workspace.create({
        owner,
        title,
        description,
        icon,
        color,
        visibility,
    });
     await WorkspaceMember.create({
    workspace: workspace._id,
    user: owner,
    role: "owner",
    });
    await activityLogService.createLog({
    workspace: workspace._id,
    user: owner,
    action: "WORKSPACE_CREATED",
    entityType: "workspace",
    entityId: workspace._id,
    message: `Created workspace "${workspace.title}"`,
});
    return workspace;
};

const getMyWorkspaces = async (userId) => {

    return await Workspace.find({
        owner: userId,
        isArchived: false,
    }).sort({ createdAt: -1 });

};


const getAllWorkspaces = async (userId) => {

    const workspaces = await Workspace.find({
        owner: userId,
    }).sort({ createdAt: -1 });

    return workspaces;
};

const getWorkspaceById = async (workspaceId, userId) => {

    console.log("Workspace ID:", workspaceId);
    console.log("Current User ID:", userId);

    const workspace = await Workspace.findById(workspaceId);

    console.log("Workspace Found:", workspace);

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    return workspace;
};
//update workspace
const updateWorkspace = async (workspaceId, userId, data) => {

    const workspace = await Workspace.findOne({
        _id: workspaceId,
        owner: userId,
    });

    if (!workspace) {
        throw new ApiError(404, "Workspace not found");
    }

    workspace.title = data.title ?? workspace.title;
    workspace.description = data.description ?? workspace.description;
    workspace.icon = data.icon ?? workspace.icon;
    workspace.color = data.color ?? workspace.color;
    workspace.visibility = data.visibility ?? workspace.visibility;

    await workspace.save();
    await activityLogService.createLog({
    workspace: workspace._id,
    user: userId,
    action: "WORKSPACE_UPDATED",
    entityType: "workspace",
    entityId: workspace._id,
    message: `Updated workspace "${workspace.title}"`,
});
    return workspace;
};
//delete workspace
const deleteWorkspace = async (workspaceId, userId) => {

    const workspace = await Workspace.findOne({
        _id: workspaceId,
        owner: userId,
    });

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    await workspace.deleteOne();

    return true;
};
//achieve workspace
const archiveWorkspace = async (workspaceId, userId) => {

    const workspace = await Workspace.findOne({
        _id: workspaceId,
        owner: userId,
    });

    if (!workspace) {
        throw new ApiError(404, "Workspace not found");
    }

    workspace.isArchived = true;

    await workspace.save();
     await activityLogService.createLog({
    workspace: workspace._id,
    user: userId,
    action: "WORKSPACE_UPDATED",
    entityType: "workspace",
    entityId: workspace._id,
    message: `Updated workspace "${workspace.title}"`,
});
    return workspace;
};
//restore workspace
const restoreWorkspace = async (workspaceId, userId) => {

    const workspace = await Workspace.findOne({
        _id: workspaceId,
        owner: userId,
    });

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    workspace.isArchived = false;

    await workspace.save();

    return workspace;
};

export default {
    createWorkspace,
    getMyWorkspaces,
    getAllWorkspaces,
    getWorkspaceById,
    updateWorkspace,
    deleteWorkspace,
    archiveWorkspace,
    restoreWorkspace ,
};
