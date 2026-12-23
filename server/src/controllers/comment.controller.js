import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import commentService from "../services/comment.service.js";

const createComment = asyncHandler(async (req, res) => {

    const comment = await commentService.createComment({
        taskId: req.body.taskId,
        userId: req.user._id,
        content: req.body.content,
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            "Comment created successfully",
            comment
        )
    );

});

const getTaskComments = asyncHandler(async (req, res) => {

    const comments =
        await commentService.getTaskComments(
            req.params.taskId,
            req.user._id
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Comments fetched successfully",
            comments
        )
    );

});

const updateComment = asyncHandler(async (req, res) => {

    const comment =
        await commentService.updateComment(
            req.params.commentId,
            req.user._id,
            req.body.content
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Comment updated successfully",
            comment
        )
    );

});

const deleteComment = asyncHandler(async (req, res) => {

    await commentService.deleteComment(
        req.params.commentId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Comment deleted successfully",
            null
        )
    );

});

export {
    createComment,
    getTaskComments,
    updateComment,
    deleteComment,
};