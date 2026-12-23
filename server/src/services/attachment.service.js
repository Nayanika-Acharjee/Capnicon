import fs from "fs";
import Attachment from "../models/attachment.js";
import Task from "../models/task.js";
import Project from "../models/project.js";
import Workspace from "../models/workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import cloudinary from "../utils/cloudinary.js";
import ApiError from "../utils/ApiError.js";
import activityLogService from "./activityLog.service.js";

const checkAccess = async (taskId, userId) => {

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    const project = await Project.findById(task.project);

    const workspace = await Workspace.findById(project.workspace);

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

    return task;
};

const uploadAttachment = async ({
    taskId,
    userId,
    file,
}) => {

    await checkAccess(taskId, userId);

    if (!file) {
        throw new ApiError(400, "No file uploaded");
    }

    const result = await cloudinary.uploader.upload(
        file.path,
        {
            resource_type: "auto",
            folder: "capnicon/tasks",
        }
    );

    fs.unlinkSync(file.path);

    return await Attachment.create({
        task: taskId,
        uploadedBy: userId,
        fileName: file.originalname,
        fileUrl: result.secure_url,
        publicId: result.public_id,
        fileType: file.mimetype,
        fileSize: file.size,
    });
    await activityLogService.createLog({
    workspace: workspace._id,
    user: userId,
    action: "ATTACHMENT_UPLOADED",
    entityType: "attachment",
    entityId: attachment._id,
    message: `Uploaded "${attachment.fileName}"`,
});

};

const getTaskAttachments = async (
    taskId,
    userId
) => {

    await checkAccess(taskId, userId);

    return await Attachment.find({
        task: taskId,
    })
    .populate(
        "uploadedBy",
        "name email avatar"
    )
    .sort({
        createdAt: -1,
    });

};

const deleteAttachment = async (
    attachmentId,
    userId
) => {

    const attachment =
        await Attachment.findById(
            attachmentId
        );

    if (!attachment) {

        throw new ApiError(
            404,
            "Attachment not found"
        );

    }

    await checkAccess(
        attachment.task,
        userId
    );

    await cloudinary.uploader.destroy(
        attachment.publicId,
        {
            resource_type: "auto",
        }
    );
   await activityLogService.createLog({
    workspace: workspace._id,
    user: userId,
    action: "ATTACHMENT_DELETED",
    entityType: "attachment",
    entityId: attachment._id,
    message: `Deleted "${attachment.fileName}"`,
});

    await attachment.deleteOne();

};

export default {
    uploadAttachment,
    getTaskAttachments,
    deleteAttachment,
};