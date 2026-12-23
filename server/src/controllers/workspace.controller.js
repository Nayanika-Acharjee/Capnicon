import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import workspaceService from "../services/workspace.service.js";

const createWorkspace = asyncHandler(async (req, res) => {
const { title, description, icon, color, visibility } = req.body;

const workspace = await workspaceService.createWorkspace({
    owner: req.user._id,
    title,
    description,
    icon,
    color,
    visibility,
    });

    res.status(201).json(
        new ApiResponse(
            201,
            "Workspace created successfully",
            workspace
        )
    );

});

const getMyWorkspaces = asyncHandler(async (req, res) => {

    const workspaces = await workspaceService.getMyWorkspaces(
        req.user._id
    );

    res.status(200).json(
        new ApiResponse(
            200,
            "Workspaces fetched successfully",
            workspaces
        )
    );

});

const getAllWorkspaces = asyncHandler(async (req, res) => {

    const workspaces = await workspaceService.getAllWorkspaces(
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Workspaces fetched successfully",
            workspaces
        )
    );

});
const getWorkspaceById = asyncHandler(async (req, res) => {

    const workspace =
        await workspaceService.getWorkspaceById(
            req.params.workspaceId,
            req.user._id
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Workspace fetched successfully",
            workspace
        )
    );

});
const updateWorkspace = asyncHandler(async (req, res) => {

    const workspace = await workspaceService.updateWorkspace(
        req.params.workspaceId,
        req.user._id,
        req.body
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Workspace updated successfully",
            workspace
        )
    );

});

const deleteWorkspace = asyncHandler(async (req, res) => {

    await workspaceService.deleteWorkspace(
        req.params.workspaceId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Workspace deleted successfully",
            null
        )
    );

});
const archiveWorkspace = asyncHandler(async (req, res) => {

    const workspace =
        await workspaceService.archiveWorkspace(
            req.params.workspaceId,
            req.user._id
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Workspace archived successfully",
            workspace
        )
    );

});
const restoreWorkspace = asyncHandler(async (req, res) => {

    const workspace =
        await workspaceService.restoreWorkspace(
            req.params.workspaceId,
            req.user._id
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Workspace restored successfully",
            workspace
        )
    );

});
export {
    createWorkspace,
    getMyWorkspaces,
    getAllWorkspaces,
    getWorkspaceById,
    updateWorkspace,
    deleteWorkspace,
    archiveWorkspace,
    restoreWorkspace,
};