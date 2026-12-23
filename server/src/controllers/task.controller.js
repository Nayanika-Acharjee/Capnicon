import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import taskService from "../services/task.service.js";

const createTask = asyncHandler(async (req, res) => {

    const task = await taskService.createTask({
        projectId: req.body.projectId,
        listId: req.body.listId,
        title: req.body.title,
        description: req.body.description,
        priority: req.body.priority,
        dueDate: req.body.dueDate,
        startDate: req.body.startDate,
        assignees: req.body.assignees,
        createdBy: req.user._id,
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            "Task created successfully",
            task
        )
    );

});

const getProjectTasks = asyncHandler(async (req, res) => {

    const tasks = await taskService.getProjectTasks(
        req.params.projectId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Project tasks fetched successfully",
            tasks
        )
    );

});

const getListTasks = asyncHandler(async (req, res) => {

    const tasks = await taskService.getListTasks(
        req.params.listId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "List tasks fetched successfully",
            tasks
        )
    );

});

const getTaskById = asyncHandler(async (req, res) => {

    const task = await taskService.getTaskById(
        req.params.taskId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Task fetched successfully",
            task
        )
    );

});

const updateTask = asyncHandler(async (req, res) => {

    const task = await taskService.updateTask(
        req.params.taskId,
        req.user._id,
        req.body
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Task updated successfully",
            task
        )
    );

});

const deleteTask = asyncHandler(async (req, res) => {

    await taskService.deleteTask(
        req.params.taskId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Task deleted successfully",
            null
        )
    );

});

const archiveTask = asyncHandler(async (req, res) => {

    const task = await taskService.archiveTask(
        req.params.taskId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Task archived successfully",
            task
        )
    );

});

const restoreTask = asyncHandler(async (req, res) => {

    const task = await taskService.restoreTask(
        req.params.taskId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Task restored successfully",
            task
        )
    );

});

const moveTask = asyncHandler(async (req, res) => {

    const task = await taskService.moveTask(
        req.params.taskId,
        req.body.listId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Task moved successfully",
            task
        )
    );

});

const reorderTasks = asyncHandler(async (req, res) => {

    const tasks = await taskService.reorderTasks(
        req.body.listId,
        req.body.tasks,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Tasks reordered successfully",
            tasks
        )
    );

});

export {
    createTask,
    getProjectTasks,
    getListTasks,
    getTaskById,
    updateTask,
    deleteTask,
    archiveTask,
    restoreTask,
    moveTask,
    reorderTasks,
};