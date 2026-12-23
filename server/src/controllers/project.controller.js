
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import projectService from "../services/project.service.js";

const createProject = asyncHandler(async (req, res) => {
    const project = await projectService.createProject({
        workspaceId: req.body.workspaceId,
        title: req.body.title,
        description: req.body.description,
        icon: req.body.icon,
        color: req.body.color,
        createdBy: req.user._id,
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            "Project created successfully",
            project
        )
    );
});

const getMyProjects = asyncHandler(async (req, res) => {
    const projects = await projectService.getMyProjects(
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Projects fetched successfully",
            projects
        )
    );
});

const getWorkspaceProjects = asyncHandler(async (req, res) => {
    const projects = await projectService.getWorkspaceProjects(
        req.params.workspaceId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Projects fetched successfully",
            projects
        )
    );
});

const getProjectById = asyncHandler(async (req, res) => {
    const project = await projectService.getProjectById(
        req.params.projectId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Project fetched successfully",
            project
        )
    );
});

const updateProject = asyncHandler(async (req, res) => {
    const project = await projectService.updateProject(
        req.params.projectId,
        req.user._id,
        req.body
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Project updated successfully",
            project
        )
    );
});

const deleteProject = asyncHandler(async (req, res) => {
    await projectService.deleteProject(
        req.params.projectId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Project deleted successfully",
            null
        )
    );
});

const archiveProject = asyncHandler(async (req, res) => {
    const project = await projectService.archiveProject(
        req.params.projectId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Project archived successfully",
            project
        )
    );
});

const restoreProject = asyncHandler(async (req, res) => {
    const project = await projectService.restoreProject(
        req.params.projectId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Project restored successfully",
            project
        )
    );
});

export {
    createProject,
    getMyProjects,
    getWorkspaceProjects,
    getProjectById,
    updateProject,
    deleteProject,
    archiveProject,
    restoreProject,
};
