import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
    {
        task: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            required: true,
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        fileName: {
            type: String,
            required: true,
        },

        fileUrl: {
            type: String,
            required: true,
        },

        publicId: {
            type: String,
            required: true,
        },

        fileType: {
            type: String,
            default: "",
        },

        fileSize: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const Attachment =
    mongoose.models.Attachment ||
    mongoose.model(
        "Attachment",
        attachmentSchema
    );

export default Attachment;