import Task from "../models/task.js";
import List from "../models/list.js";
import Project from "../models/project.js";
import Workspace from "../models/workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import ApiError from "../utils/ApiError.js";

import activityLogService from "./activityLog.service.js";
import notificationService from "./notification.service.js";


const checkAccess = async (projectId, userId) => {

    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(
            404,
            "Project not found"
        );
    }

    const workspace =
        await Workspace.findById(
            project.workspace
        );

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


// CREATE TASK
const createTask = async ({
    projectId,
    listId,
    title,
    description,
    priority,
    dueDate,
    startDate,
    assignees,
    createdBy,
}) => {

    const project =
        await checkAccess(
            projectId,
            createdBy
        );

    const list =
        await List.findById(listId);

    if (!list) {
        throw new ApiError(
            404,
            "List not found"
        );
    }

    const count =
        await Task.countDocuments({
            list: listId,
        });

    const task = await Task.create({
        project: projectId,
        list: listId,
        title,
        description,
        priority,
        dueDate,
        startDate,
        assignees,
        createdBy,
        position: count,
    });


    // Activity Log
    await activityLogService.createLog({
        workspace: project.workspace,
        user: createdBy,
        action: "TASK_CREATED",
        entityType: "task",
        entityId: task._id,
        message: `Created task "${task.title}"`,
    });


    // Notifications
    if (assignees && assignees.length > 0) {

        for (const assigneeId of assignees) {

            // Don't notify the creator about their own task
            if (
                assigneeId.toString() ===
                createdBy.toString()
            ) {
                continue;
            }

            await notificationService.createNotification({
                recipient: assigneeId,
                workspace: project.workspace,
                type: "task_assigned",
                message: `You were assigned to task "${task.title}"`,
                entityType: "task",
                entityId: task._id,
            });
        }
    }


    return task;
};


// GET PROJECT TASKS
const getProjectTasks = async (
    projectId,
    userId
) => {

    await checkAccess(
        projectId,
        userId
    );

    return await Task.find({
        project: projectId,
        isArchived: false,
    })
        .populate(
            "assignees",
            "name email avatar"
        )
        .sort({
            position: 1,
        });
};


// GET LIST TASKS
const getListTasks = async (
    listId,
    userId
) => {

    const list =
        await List.findById(listId);

    if (!list) {
        throw new ApiError(
            404,
            "List not found"
        );
    }

    await checkAccess(
        list.project,
        userId
    );

    return await Task.find({
        list: listId,
        isArchived: false,
    })
        .populate(
            "assignees",
            "name email avatar"
        )
        .sort({
            position: 1,
        });
};


// GET TASK
const getTaskById = async (
    taskId,
    userId
) => {

    const task =
        await Task.findById(taskId)
            .populate(
                "assignees",
                "name email avatar"
            );

    if (!task) {
        throw new ApiError(
            404,
            "Task not found"
        );
    }

    await checkAccess(
        task.project,
        userId
    );

    return task;
};


// UPDATE TASK
const updateTask = async (
    taskId,
    userId,
    updateData
) => {

    const task =
        await getTaskById(
            taskId,
            userId
        );

    Object.assign(
        task,
        updateData
    );

    await task.save();

    const project =
        await Project.findById(
            task.project
        );

    // Activity Log
    await activityLogService.createLog({
        workspace: project.workspace,
        user: userId,
        action: "TASK_UPDATED",
        entityType: "task",
        entityId: task._id,
        message: `Updated task "${task.title}"`,
    });

    return task;
};


// DELETE TASK
const deleteTask = async (
    taskId,
    userId
) => {

    const task =
        await getTaskById(
            taskId,
            userId
        );

    const project =
        await Project.findById(
            task.project
        );

    await activityLogService.createLog({
        workspace: project.workspace,
        user: userId,
        action: "TASK_DELETED",
        entityType: "task",
        entityId: task._id,
        message: `Deleted task "${task.title}"`,
    });

    await task.deleteOne();
};


// ARCHIVE TASK
const archiveTask = async (
    taskId,
    userId
) => {

    const task =
        await getTaskById(
            taskId,
            userId
        );

    task.isArchived = true;

    await task.save();

    const project =
        await Project.findById(
            task.project
        );

    await activityLogService.createLog({
        workspace: project.workspace,
        user: userId,
        action: "TASK_ARCHIVED",
        entityType: "task",
        entityId: task._id,
        message: `Archived task "${task.title}"`,
    });

    return task;
};


// RESTORE TASK
const restoreTask = async (
    taskId,
    userId
) => {

    const task =
        await getTaskById(
            taskId,
            userId
        );

    task.isArchived = false;

    await task.save();

    const project =
        await Project.findById(
            task.project
        );

    await activityLogService.createLog({
        workspace: project.workspace,
        user: userId,
        action: "TASK_RESTORED",
        entityType: "task",
        entityId: task._id,
        message: `Restored task "${task.title}"`,
    });

    return task;
};


// MOVE TASK
const moveTask = async (
    taskId,
    listId,
    userId
) => {

    const task =
        await getTaskById(
            taskId,
            userId
        );

    task.list = listId;

    await task.save();

    const project =
        await Project.findById(
            task.project
        );

    await activityLogService.createLog({
        workspace: project.workspace,
        user: userId,
        action: "TASK_MOVED",
        entityType: "task",
        entityId: task._id,
        message: `Moved task "${task.title}"`,
    });

    return task;
};


// REORDER TASKS
const reorderTasks = async (
    listId,
    tasks,
    userId
) => {

    const list =
        await List.findById(
            listId
        );

    if (!list) {
        throw new ApiError(
            404,
            "List not found"
        );
    }

    await checkAccess(
        list.project,
        userId
    );

    for (const task of tasks) {

        await Task.findByIdAndUpdate(
            task.id,
            {
                position: task.position,
            }
        );
    }

    return await Task.find({
        list: listId,
    }).sort({
        position: 1,
    });
};


export default {
    createTask,
    getProjectTasks,
    getListTasks,
    getTaskById,
    updateTask,
    deleteTask,
    archiveTask,
    restoreTask,
    moveTask,
    reorderTasks,
};