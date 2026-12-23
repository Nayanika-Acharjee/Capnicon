import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import attachmentService from "../services/attachment.service.js";

const uploadAttachment = asyncHandler(async (req, res) => {

    const attachment =
        await attachmentService.uploadAttachment({

            taskId: req.params.taskId,
            userId: req.user._id,
            file: req.file,

        });

    return res.status(201).json(
        new ApiResponse(
            201,
            "Attachment uploaded successfully",
            attachment
        )
    );

});

const getTaskAttachments = asyncHandler(async (req, res) => {

    const attachments =
        await attachmentService.getTaskAttachments(
            req.params.taskId,
            req.user._id
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Attachments fetched successfully",
            attachments
        )
    );

});

const deleteAttachment = asyncHandler(async (req, res) => {

    await attachmentService.deleteAttachment(
        req.params.attachmentId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Attachment deleted successfully",
            null
        )
    );

});

export {
    uploadAttachment,
    getTaskAttachments,
    deleteAttachment,
};