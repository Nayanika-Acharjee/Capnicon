import mongoose from "mongoose";

import Workspace from "../models/Workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import ApiError from "../utils/ApiError.js";

const getWorkspaceContext = async (workspaceId, userId) => {
    // Validate workspace ID
    if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
        throw new ApiError(
            400,
            "Invalid workspace ID"
        );
    }

    // Validate user ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new ApiError(
            400,
            "Invalid user ID"
        );
    }

    // Get workspace
    const workspace = await Workspace.findOne({
        _id: workspaceId,
        isArchived: false,
    })
        .populate(
            "owner",
            "name email avatar"
        )
        .lean();

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    // Check whether current user belongs to workspace
    const currentMember =
        await WorkspaceMember.findOne({
            workspace: workspaceId,
            user: userId,
        })
            .populate(
                "user",
                "name email avatar"
            )
            .lean();

    if (!currentMember) {
        throw new ApiError(
            403,
            "You are not a member of this workspace"
        );
    }

    // Get all workspace members
    const members =
        await WorkspaceMember.find({
            workspace: workspaceId,
        })
            .populate(
                "user",
                "name email avatar"
            )
            .sort({
                createdAt: 1,
            })
            .lean();

    return {
        workspace: {
            id: workspace._id.toString(),
            title: workspace.title,
            description:
                workspace.description || "",
            visibility:
                workspace.visibility,

            owner: workspace.owner
                ? {
                      id: workspace.owner._id.toString(),
                      name: workspace.owner.name,
                      email: workspace.owner.email,
                      avatar:
                          workspace.owner.avatar || "",
                  }
                : null,
        },

        currentUser: {
            id: currentMember.user._id.toString(),
            name: currentMember.user.name,
            email: currentMember.user.email,
            avatar:
                currentMember.user.avatar || "",
            role: currentMember.role,
        },

        members: members.map((member) => ({
            id: member.user._id.toString(),
            name: member.user.name,
            email: member.user.email,
            avatar:
                member.user.avatar || "",
            role: member.role,
        })),
    };
};

const formatWorkspaceContext = (context) => {
    if (!context) {
        return "";
    }

    const workspace =
        context.workspace || {};

    const owner =
        workspace.owner || {};

    const currentUser =
        context.currentUser || {};

    const members =
        context.members || [];

    const lines = [];

    lines.push(
        "CAPNICON WORKSPACE CONTEXT"
    );

    lines.push("");

    lines.push(
        `Workspace: ${
            workspace.title ||
            "Untitled workspace"
        }`
    );

    if (workspace.description) {
        lines.push(
            `Description: ${workspace.description}`
        );
    }

    lines.push(
        `Visibility: ${
            workspace.visibility ||
            "private"
        }`
    );

    lines.push("");

    if (owner.name) {
        lines.push(
            `Workspace Owner: ${owner.name}`
        );
    }

    if (currentUser.name) {
        lines.push(
            `Current User: ${currentUser.name}`
        );

        lines.push(
            `Current User Role: ${
                currentUser.role ||
                "member"
            }`
        );
    }

    lines.push("");

    lines.push(
        "Workspace Members:"
    );

    if (members.length === 0) {
        lines.push(
            "- No members found"
        );
    } else {
        members.forEach((member) => {
            lines.push(
                `- ${member.name} — ${member.role}`
            );
        });
    }

    return lines.join("\n");
};

export default {
    getWorkspaceContext,
    formatWorkspaceContext,
};