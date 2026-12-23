import ActivityLog from "../models/activityLog.js";
import Workspace from "../models/workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import ApiError from "../utils/ApiError.js";

const createLog = async ({
    workspace,
    user,
    action,
    entityType,
    entityId,
    message,
}) => {

    return await ActivityLog.create({
        workspace,
        user,
        action,
        entityType,
        entityId,
        message,
    });

};

const getWorkspaceLogs = async (
    workspaceId,
    userId
) => {

    const workspace =
        await Workspace.findById(workspaceId);

    if (!workspace) {

        throw new ApiError(
            404,
            "Workspace not found"
        );

    }

    const isOwner =
        workspace.owner.toString() ===
        userId.toString();

    const member =
        await WorkspaceMember.findOne({
            workspace: workspaceId,
            user: userId,
        });

    if (!isOwner && !member) {

        throw new ApiError(
            403,
            "You are not a member"
        );

    }

    return await ActivityLog.find({
        workspace: workspaceId,
    })
    .populate(
        "user",
        "name email avatar"
    )
    .sort({
        createdAt: -1,
    });

};

export default {

    createLog,
    getWorkspaceLogs,

};