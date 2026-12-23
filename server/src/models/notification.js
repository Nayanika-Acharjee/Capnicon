import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace",
            required: true,
        },

        type: {
            type: String,
            enum: [
                "workspace_invite",
                "task_assigned",
                "comment",
                "mention",
                "member_role",
                "attachment",
            ],
            required: true,
        },

        message: {
            type: String,
            required: true,
        },

        entityType: {
            type: String,
            enum: [
                "workspace",
                "task",
                "comment",
                "member",
                "attachment",
            ],
            default: null,
        },

        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null,
        },

        isRead: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const Notification =
    mongoose.models.Notification ||
    mongoose.model("Notification", notificationSchema);

export default Notification;