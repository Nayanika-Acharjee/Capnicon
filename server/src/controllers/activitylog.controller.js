import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import activityLogService from "../services/activityLog.service.js";

const getWorkspaceLogs = asyncHandler(async (req, res) => {

    const logs =
        await activityLogService.getWorkspaceLogs(
            req.params.workspaceId,
            req.user._id
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Activity logs fetched successfully",
            logs
        )
    );

});

export {
    getWorkspaceLogs,
};