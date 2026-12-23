import mongoose from "mongoose";

const workspaceSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: 500,
        },

        icon: {
            type: String,
            default: "📁",
        },

        color: {
            type: String,
            default: "#4F46E5",
        },

        visibility: {
            type: String,
            enum: ["private", "shared"],
            default: "private",
        },

        isArchived: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const Workspace =
    mongoose.models.Workspace ||
    mongoose.model("Workspace", workspaceSchema);

export default Workspace;