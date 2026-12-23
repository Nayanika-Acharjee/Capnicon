import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import listService from "../services/list.service.js";

const createList = asyncHandler(async (req, res) => {

    const list = await listService.createList({
        projectId: req.body.projectId,
        title: req.body.title,
        color: req.body.color,
        createdBy: req.user._id,
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            "List created successfully",
            list
        )
    );
});

const getProjectLists = asyncHandler(async (req, res) => {

    const lists = await listService.getProjectLists(
        req.params.projectId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Lists fetched successfully",
            lists
        )
    );
});

const getListById = asyncHandler(async (req, res) => {

    const list = await listService.getListById(
        req.params.listId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "List fetched successfully",
            list
        )
    );
});

const updateList = asyncHandler(async (req, res) => {

    const list = await listService.updateList(
        req.params.listId,
        req.user._id,
        req.body
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "List updated successfully",
            list
        )
    );
});

const deleteList = asyncHandler(async (req, res) => {

    await listService.deleteList(
        req.params.listId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "List deleted successfully",
            null
        )
    );
});

const archiveList = asyncHandler(async (req, res) => {

    const list = await listService.archiveList(
        req.params.listId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "List archived successfully",
            list
        )
    );
});

const restoreList = asyncHandler(async (req, res) => {

    const list = await listService.restoreList(
        req.params.listId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "List restored successfully",
            list
        )
    );
});

const reorderLists = asyncHandler(async (req, res) => {

    const lists = await listService.reorderLists(
        req.body.projectId,
        req.body.lists,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Lists reordered successfully",
            lists
        )
    );
});

export {
    createList,
    getProjectLists,
    getListById,
    updateList,
    deleteList,
    archiveList,
    restoreList,
    reorderLists,
};