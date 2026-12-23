import mongoose from "mongoose";

const workspaceInvitationSchema =
    new mongoose.Schema(
        {
            workspace: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Workspace",
                required: true,
            },

            invitedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true,
            },

            email: {
                type: String,
                required: true,
                lowercase: true,
                trim: true,
            },

            role: {
                type: String,
                enum: [
                    "admin",
                    "member",
                    "viewer",
                ],
                default: "member",
            },

            status: {
                type: String,
                enum: [
                    "pending",
                    "accepted",
                    "rejected",
                ],
                default: "pending",
            },
        },
        {
            timestamps: true,
        }
    );

const workspaceInvitation =
    mongoose.model(
        "workspaceInvitation",
        workspaceInvitationSchema
    );

export default workspaceInvitation;