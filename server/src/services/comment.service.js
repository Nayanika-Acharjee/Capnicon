import Comment from "../models/comment.js";
import Task from "../models/task.js";
import Project from "../models/project.js";
import Workspace from "../models/workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import ApiError from "../utils/ApiError.js";
import activityLogService from "./activityLog.service.js";

const checkAccess = async (
    taskId,
    userId
) => {

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(
            404,
            "Task not found"
        );
    }

    const project =
        await Project.findById(task.project);

    const workspace =
        await Workspace.findById(
            project.workspace
        );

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

    return task;

};

const createComment = async ({
    taskId,
    userId,
    content,
}) => {

    await checkAccess(
        taskId,
        userId
    );

    return await Comment.create({
        task: taskId,
        user: userId,
        content,
    });
    await activityLogService.createLog({
    workspace: project.workspace,
    user: userId,
    action: "COMMENT_CREATED",
    entityType: "comment",
    entityId: comment._id,
    message: "Added a comment",
});

};

const getTaskComments = async (
    taskId,
    userId
) => {

    await checkAccess(
        taskId,
        userId
    );

    return await Comment.find({
        task: taskId,
        isDeleted: false,
    })
    .populate(
        "user",
        "name email avatar"
    )
    .sort({
        createdAt: 1,
    });

};

const updateComment = async (
    commentId,
    userId,
    content
) => {

    const comment =
        await Comment.findById(commentId);

    if (!comment) {

        throw new ApiError(
            404,
            "Comment not found"
        );

    }

    if (
        comment.user.toString() !==
        userId.toString()
    ) {

        throw new ApiError(
            403,
            "Not allowed"
        );

    }

    comment.content = content;
    comment.isEdited = true;

    await comment.save();

    return comment;

};

const deleteComment = async (
    commentId,
    userId
) => {

    const comment =
        await Comment.findById(commentId);

    if (!comment) {

        throw new ApiError(
            404,
            "Comment not found"
        );

    }

    if (
        comment.user.toString() !==
        userId.toString()
    ) {

        throw new ApiError(
            403,
            "Not allowed"
        );

    }

    comment.isDeleted = true;

    await comment.save();
    await activityLogService.createLog({
    workspace: project.workspace,
    user: userId,
    action: "COMMENT_DELETED",
    entityType: "comment",
    entityId: comment._id,
    message: "Deleted a comment",
});

};

export default {

    createComment,
    getTaskComments,
    updateComment,
    deleteComment,

};