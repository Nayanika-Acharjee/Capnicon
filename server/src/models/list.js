import mongoose from "mongoose";

const listSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
        },

        color: {
            type: String,
            default: "#4F46E5",
        },

        position: {
            type: Number,
            default: 0,
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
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

const List =
    mongoose.models.List ||
    mongoose.model("List", listSchema);

export default List;