import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },

        list: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "List",
            required: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            default: "",
        },

        priority: {
            type: String,
            enum: [
                "low",
                "medium",
                "high",
                "urgent",
            ],
            default: "medium",
        },

        status: {
            type: String,
            enum: [
                "todo",
                "in-progress",
                "review",
                "completed",
            ],
            default: "todo",
        },

        dueDate: {
            type: Date,
        },

        startDate: {
            type: Date,
        },

        position: {
            type: Number,
            default: 0,
        },

        assignees: [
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

        isArchived: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const Task =
    mongoose.models.Task ||
    mongoose.model(
        "Task",
        taskSchema
    );

export default Task;