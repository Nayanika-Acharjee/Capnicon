import mongoose from "mongoose";

const groupMessageSchema = new mongoose.Schema(
    {
        group: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "GroupChat",
            required: true,
            index: true,
        },

        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000,
        },
    },
    {
        timestamps: true,
    }
);

groupMessageSchema.index({
    group: 1,
    createdAt: 1,
});

const GroupMessage = mongoose.model(
    "GroupMessage",
    groupMessageSchema
);

export default GroupMessage;