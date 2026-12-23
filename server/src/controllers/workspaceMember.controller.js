import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import workspaceMemberService from "../services/workspaceMember.service.js";

const inviteMember = asyncHandler(async (req, res) => {

    const { email, role } = req.body;

    const invitation =
        await workspaceMemberService.inviteMember(
            req.params.workspaceId,
            req.user._id,
            email,
            role
        );

    return res.status(201).json(
        new ApiResponse(
            201,
            "Invitation sent successfully",
            invitation
        )
    );

});
const acceptInvitation = asyncHandler(async (req, res) => {

    const invitation =
        await workspaceMemberService.acceptInvitation(
            req.params.invitationId,
            req.user._id
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Invitation accepted successfully",
            invitation
        )
    );

});
const getWorkspaceMembers = asyncHandler(async (req, res) => {

    const members =
        await workspaceMemberService.getWorkspaceMembers(
            req.params.workspaceId,
            req.user._id
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Workspace members fetched successfully",
            members
        )
    );

});
//update controller role
const updateMemberRole = asyncHandler(async (req, res) => {

    const { role } = req.body;

    const member =
        await workspaceMemberService.updateMemberRole(
            req.params.memberId,
            req.user._id,
            role
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Member role updated successfully",
            member
        )
    );

});
//remove member
const removeMember = asyncHandler(async (req, res) => {

    await workspaceMemberService.removeMember(
        req.params.memberId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Member removed successfully",
            null
        )
    );

});
//reject invitation
const rejectInvitation = asyncHandler(async (
    req,
    res
) => {

    const invitation =
        await workspaceMemberService.rejectInvitation(
            req.params.invitationId,
            req.user.email
        );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Invitation rejected successfully",
            invitation
        )
    );

});
export {
    inviteMember,
    acceptInvitation,
    getWorkspaceMembers,
    updateMemberRole,
    removeMember,
    rejectInvitation,
};