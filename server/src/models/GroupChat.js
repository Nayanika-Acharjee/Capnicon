import mongoose from "mongoose";

const groupChatSchema = new mongoose.Schema(
    {
        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace",
            required: true,
            unique: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
            default: "General",
        },

        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const GroupChat = mongoose.model(
    "GroupChat",
    groupChatSchema
);

export default GroupChat;