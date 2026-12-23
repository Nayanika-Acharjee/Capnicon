import mongoose from "mongoose";

import GroupChat from "../models/GroupChat.js";
import GroupMessage from "../models/GroupMessage.js";
import Workspace from "../models/Workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import ApiError from "../utils/ApiError.js";


/*
|--------------------------------------------------------------------------
| Check workspace membership
|--------------------------------------------------------------------------
*/

const ensureWorkspaceMember = async (
    workspaceId,
    userId
) => {

    if (
        !mongoose.Types.ObjectId.isValid(workspaceId)
    ) {
        throw new ApiError(
            400,
            "Invalid workspace ID"
        );
    }

    if (
        !mongoose.Types.ObjectId.isValid(userId)
    ) {
        throw new ApiError(
            400,
            "Invalid user ID"
        );
    }

    const workspace =
        await Workspace.findOne({
            _id: workspaceId,
            isArchived: false,
        });

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    // Owner is automatically allowed
    if (
        workspace.owner.toString() ===
        userId.toString()
    ) {
        return workspace;
    }

    const member =
        await WorkspaceMember.findOne({
            workspace: workspaceId,
            user: userId,
        });

    if (!member) {
        throw new ApiError(
            403,
            "You are not a member of this workspace"
        );
    }

    return workspace;
};


/*
|--------------------------------------------------------------------------
| Get or create General group
|--------------------------------------------------------------------------
*/

const getOrCreateGroup = async (
    workspaceId,
    userId
) => {

    await ensureWorkspaceMember(
        workspaceId,
        userId
    );

    let group =
        await GroupChat.findOne({
            workspace: workspaceId,
        });

    if (!group) {

        const workspace =
            await Workspace.findById(
                workspaceId
            );

        const members =
            await WorkspaceMember.find({
                workspace: workspaceId,
            }).select("user");

        const memberIds =
            members.map(
                (member) => member.user
            );

        // Make sure owner is included
        if (
            !memberIds.some(
                (id) =>
                    id.toString() ===
                    workspace.owner.toString()
            )
        ) {
            memberIds.push(
                workspace.owner
            );
        }

        group =
            await GroupChat.create({
                workspace: workspaceId,
                name: "General",
                members: memberIds,
                createdBy: workspace.owner,
            });
    }

    return group;
};


/*
|--------------------------------------------------------------------------
| Get group details
|--------------------------------------------------------------------------
*/

const getGroup = async (
    workspaceId,
    userId
) => {

    await ensureWorkspaceMember(
        workspaceId,
        userId
    );

    const group =
        await GroupChat.findOne({
            workspace: workspaceId,
        })
        .populate(
            "members",
            "name email avatar"
        )
        .populate(
            "createdBy",
            "name email avatar"
        );

    if (!group) {
        return getOrCreateGroup(
            workspaceId,
            userId
        );
    }

    return group;
};


/*
|--------------------------------------------------------------------------
| Get messages
|--------------------------------------------------------------------------
*/

const getMessages = async (
    workspaceId,
    userId
) => {

    await ensureWorkspaceMember(
        workspaceId,
        userId
    );

    const group =
        await getOrCreateGroup(
            workspaceId,
            userId
        );

    return GroupMessage.find({
        group: group._id,
    })
        .populate(
            "sender",
            "name email avatar"
        )
        .sort({
            createdAt: 1,
        });
};


/*
|--------------------------------------------------------------------------
| Send message
|--------------------------------------------------------------------------
*/

const sendMessage = async ({
    workspaceId,
    userId,
    content,
}) => {

    if (
        !content ||
        !content.trim()
    ) {
        throw new ApiError(
            400,
            "Message cannot be empty"
        );
    }

    await ensureWorkspaceMember(
        workspaceId,
        userId
    );

    const group =
        await getOrCreateGroup(
            workspaceId,
            userId
        );

    const message =
        await GroupMessage.create({
            group: group._id,
            sender: userId,
            content: content.trim(),
        });

    await message.populate(
        "sender",
        "name email avatar"
    );

    return message;
};


/*
|--------------------------------------------------------------------------
| Add member to group
|--------------------------------------------------------------------------
*/

const syncGroupMembers = async (
    workspaceId,
    userId
) => {

    await ensureWorkspaceMember(
        workspaceId,
        userId
    );

    const group =
        await getOrCreateGroup(
            workspaceId,
            userId
        );

    const members =
        await WorkspaceMember.find({
            workspace: workspaceId,
        }).select("user");

    const memberIds =
        members.map(
            (member) => member.user
        );

    const workspace =
        await Workspace.findById(
            workspaceId
        );

    if (
        workspace &&
        !memberIds.some(
            (id) =>
                id.toString() ===
                workspace.owner.toString()
        )
    ) {
        memberIds.push(
            workspace.owner
        );
    }

    group.members = memberIds;

    await group.save();

    return group;
};


export default {
    ensureWorkspaceMember,
    getOrCreateGroup,
    getGroup,
    getMessages,
    sendMessage,
    syncGroupMembers,
};