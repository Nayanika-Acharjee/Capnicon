
import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
    {
        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace",
            required: true,
            index: true,
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        fileName: {
            type: String,
            required: true,
            trim: true,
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

        // Extracted text from text-based PDF documents
        extractedText: {
            type: String,
            default: "",
        },

        // Tracks when the PDF text was extracted
        indexedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const Document =
    mongoose.models.Document ||
    mongoose.model("Document", documentSchema);

export default Document;