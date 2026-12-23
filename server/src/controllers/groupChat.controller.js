
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import groupChatService from "../services/groupChat.service.js";
import { getIO } from "../socket.js";

/*
|--------------------------------------------------------------------------
| Get workspace group
|--------------------------------------------------------------------------
*/

const getGroup = asyncHandler(
    async (req, res) => {

        const {
            workspaceId,
        } = req.params;

        const group =
            await groupChatService.getGroup(
                workspaceId,
                req.user._id
            );

        return res.status(200).json(
            new ApiResponse(
                200,
                "Group chat fetched successfully",
                group
            )
        );
    }
);

/*
|--------------------------------------------------------------------------
| Get group messages
|--------------------------------------------------------------------------
*/

const getMessages = asyncHandler(
    async (req, res) => {

        const {
            workspaceId,
        } = req.params;

        const messages =
            await groupChatService.getMessages(
                workspaceId,
                req.user._id
            );

        return res.status(200).json(
            new ApiResponse(
                200,
                "Group messages fetched successfully",
                messages
            )
        );
    }
);

/*
|--------------------------------------------------------------------------
| Send group message
|--------------------------------------------------------------------------
*/

const sendMessage = asyncHandler(
    async (req, res) => {

        const {
            workspaceId,
        } = req.params;

        const {
            content,
        } = req.body;

        if (
            !content ||
            !content.trim()
        ) {
            throw new ApiError(
                400,
                "Message cannot be empty"
            );
        }

        const message =
            await groupChatService.sendMessage({
                workspaceId,
                userId: req.user._id,
                content,
            });

        // Broadcast the message after it has been saved in MongoDB.
        getIO()
            .to(`workspace:${workspaceId}`)
            .emit("group:new-message", message);

        return res.status(201).json(
            new ApiResponse(
                201,
                "Message sent successfully",
                message
            )
        );
    }
);

/*
|--------------------------------------------------------------------------
| Sync group members
|--------------------------------------------------------------------------
*/

const syncMembers = asyncHandler(
    async (req, res) => {

        const {
            workspaceId,
        } = req.params;

        const group =
            await groupChatService.syncGroupMembers(
                workspaceId,
                req.user._id
            );

        return res.status(200).json(
            new ApiResponse(
                200,
                "Group members synced successfully",
                group
            )
        );
    }
);

export {
    getGroup,
    getMessages,
    sendMessage,
    syncMembers,
};