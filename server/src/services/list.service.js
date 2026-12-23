
import List from "../models/list.js";
import Project from "../models/project.js";
import Workspace from "../models/workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import ApiError from "../utils/ApiError.js";
import activityLogService from "./activityLog.service.js";

const getProjectAccess = async (projectId, userId) => {
    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const workspace = await Workspace.findById(project.workspace);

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

    return { project, workspace };
};

const getListContext = async (listId, userId) => {
    const list = await List.findById(listId);

    if (!list) {
        throw new ApiError(404, "List not found");
    }

    const { project, workspace } = await getProjectAccess(
        list.project,
        userId
    );

    return { list, project, workspace };
};

const createList = async ({
    projectId,
    title,
    color,
    createdBy,
}) => {
    const { project } = await getProjectAccess(
        projectId,
        createdBy
    );

    const position = await List.countDocuments({
        project: projectId,
    });

    const list = await List.create({
        project: projectId,
        title,
        color,
        position,
        createdBy,
    });

    await activityLogService.createLog({
        workspace: project.workspace,
        user: createdBy,
        action: "LIST_CREATED",
        entityType: "list",
        entityId: list._id,
        message: `Created list "${list.title}"`,
    });

    return list;
};

const getProjectLists = async (projectId, userId) => {
    await getProjectAccess(projectId, userId);

    return List.find({
        project: projectId,
        isArchived: false,
    }).sort({ position: 1 });
};

const getListById = async (listId, userId) => {
    const { list } = await getListContext(listId, userId);
    return list;
};

const updateList = async (listId, userId, updateData) => {
    const { list } = await getListContext(listId, userId);

    if (updateData.title !== undefined) {
        list.title = updateData.title;
    }

    if (updateData.color !== undefined) {
        list.color = updateData.color;
    }

    if (updateData.position !== undefined) {
        list.position = updateData.position;
    }

    await list.save();

    return list;
};

const deleteList = async (listId, userId) => {
    const { list, project } = await getListContext(
        listId,
        userId
    );

    await activityLogService.createLog({
        workspace: project.workspace,
        user: userId,
        action: "LIST_DELETED",
        entityType: "list",
        entityId: list._id,
        message: `Deleted list "${list.title}"`,
    });

    await list.deleteOne();

    return true;
};

const archiveList = async (listId, userId) => {
    const { list, project } = await getListContext(
        listId,
        userId
    );

    list.isArchived = true;
    await list.save();

    await activityLogService.createLog({
        workspace: project.workspace,
        user: userId,
        action: "LIST_ARCHIVED",
        entityType: "list",
        entityId: list._id,
        message: `Archived list "${list.title}"`,
    });

    return list;
};

const restoreList = async (listId, userId) => {
    const { list, project } = await getListContext(
        listId,
        userId
    );

    list.isArchived = false;
    await list.save();

    await activityLogService.createLog({
        workspace: project.workspace,
        user: userId,
        action: "LIST_RESTORED",
        entityType: "list",
        entityId: list._id,
        message: `Restored list "${list.title}"`,
    });

    return list;
};

const reorderLists = async (projectId, lists, userId) => {
    await getProjectAccess(projectId, userId);

    if (!Array.isArray(lists)) {
        throw new ApiError(400, "Invalid lists data");
    }

    for (const item of lists) {
        await List.findOneAndUpdate(
            {
                _id: item.id,
                project: projectId,
            },
            {
                position: item.position,
            }
        );
    }

    return List.find({
        project: projectId,
        isArchived: false,
    }).sort({ position: 1 });
};

export default {
    createList,
    getProjectLists,
    getListById,
    updateList,
    deleteList,
    archiveList,
    restoreList,
    reorderLists,
};
