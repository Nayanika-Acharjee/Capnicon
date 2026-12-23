import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import dashboardService from "../services/dashboard.service.js";

const getWorkspaceDashboard = asyncHandler(
    async (req, res) => {

        const dashboard =
            await dashboardService.getWorkspaceDashboard(
                req.params.workspaceId,
                req.user._id
            );

        return res.status(200).json(
            new ApiResponse(
                200,
                "Dashboard fetched successfully",
                dashboard
            )
        );
    }
);

export {
    getWorkspaceDashboard,
};