import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
    {
        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace",
            required: true,
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        action: {
            type: String,
            required: true,
        },

        entityType: {
            type: String,
            enum: [
                "workspace",
                "project",
                "list",
                "task",
                "comment",
                "attachment",
                "member",
            ],
            required: true,
        },

        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },

        message: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const ActivityLog =
    mongoose.models.ActivityLog ||
    mongoose.model(
        "ActivityLog",
        activityLogSchema
    );

export default ActivityLog;