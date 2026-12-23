import Workspace from "../models/Workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";
import WorkspaceInvitation from "../models/workspaceInvitation.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import sendEmail from "../utils/sendEmail.js";
import activityLogService from "./activityLog.service.js";

const inviteMember = async (
    workspaceId,
    invitedBy,
    email,
    role
) => {

    const workspace = await Workspace.findById(workspaceId);
    
       console.log("Workspace Owner:", workspace.owner.toString());
       console.log("Logged In User:", invitedBy.toString());
    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
       
    }

    if (
        workspace.owner.toString() !==
        invitedBy.toString()
    ) {
        throw new ApiError(
            403,
            "Only owner can invite members"
        );
    }

    const user = await User.findOne({
        email,
    });

    if (user) {

        const existingMember =
            await WorkspaceMember.findOne({
                workspace: workspaceId,
                user: user._id,
            });

        if (existingMember) {
            throw new ApiError(
                400,
                "User is already a member"
            );
        }

    }

    const existingInvite =
        await WorkspaceInvitation.findOne({
            workspace: workspaceId,
            email,
            status: "pending",
        });

    if (existingInvite) {
        throw new ApiError(
            400,
            "Invitation already sent"
        );
    }
//invite
    const invitation =
        await WorkspaceInvitation.create({
            workspace: workspaceId,
            invitedBy,
            email,
            role,
        });
        
        const inviteLink =
    `http://localhost:5173/invitations/${invitation._id}`;

try {
    await sendEmail({
        to: email,
        subject: "Workspace Invitation",
        html: `
        <h2>You've been invited to Capnicon 🎉</h2>

        <p>
            You've been invited to join a workspace as
            <b>${role}</b>.
        </p>

        <p>
            Click the button below to accept the invitation.
        </p>

        <a
            href="${inviteLink}"
            style="
                background:#4F46E5;
                color:white;
                padding:12px 20px;
                text-decoration:none;
                border-radius:8px;
            "
        >
            Accept Invitation
        </a>
     `,
    });

    console.log("✅ Invitation email sent successfully");
} catch (error) {
    console.error("❌ Invitation email failed:");
    console.error(error);
    throw error;
}
 await activityLogService.createLog({
    workspace: workspace._id,
    user: invitedBy,
    action: "MEMBER_INVITED",
    entityType: "member",
    entityId: invitation._id,
    message: `Invited ${email}`,
});

    return invitation;
};
//accept invitation
const acceptInvitation = async (
    invitationId,
    userId
) => {

    const invitation =
        await WorkspaceInvitation.findById(invitationId);

    if (!invitation) {
        throw new ApiError(
            404,
            "Invitation not found"
        );
    }

    if (invitation.status !== "pending") {
        throw new ApiError(
            400,
            "Invitation already processed"
        );
    }

    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(
            404,
            "User not found"
        );
    }

    if (
        invitation.email.toLowerCase() !==
        user.email.toLowerCase()
    ) {
        throw new ApiError(
            403,
            "This invitation is not for you"
        );
    }

    const existingMember =
        await WorkspaceMember.findOne({
            workspace: invitation.workspace,
            user: user._id,
        });

    if (existingMember) {
        throw new ApiError(
            400,
            "Already a member"
        );
    }

    await WorkspaceMember.create({
        workspace: invitation.workspace,
        user: user._id,
        role: invitation.role,
    });

    invitation.status = "accepted";

    await invitation.save();
    await activityLogService.createLog({
    workspace: workspace._id,
    user: user._id,
    action: "MEMBER_JOINED",
    entityType: "member",
    entityId: member._id,
    message: "Joined workspace",
     });
    return invitation;
};
//workspace members
const getWorkspaceMembers = async (
    workspaceId,
    userId
) => {

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

   const member = await WorkspaceMember.findOne({
    workspace: workspaceId,
    user: userId,
});

// Allow the owner even if they don't have a WorkspaceMember record
if (
    !member &&
    workspace.owner.toString() !== userId.toString()
) {
    throw new ApiError(
        403,
        "You are not a member of this workspace"
    );
}

    const members = await WorkspaceMember.find({
        workspace: workspaceId,
    })
    .populate(
        "user",
        "name email avatar"
    )
    .sort({
        createdAt: 1,
    });

    return members;
};

//update member role

const updateMemberRole = async (
    memberId,
    ownerId,
    role
) => {

    const member = await WorkspaceMember.findById(memberId);

    if (!member) {
        throw new ApiError(
            404,
            "Member not found"
        );
    }

    const workspace = await Workspace.findById(
        member.workspace
    );

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    if (
        workspace.owner.toString() !==
        ownerId.toString()
    ) {
        throw new ApiError(
            403,
            "Only owner can change roles"
        );
    }

    if (member.role === "owner") {
        throw new ApiError(
            400,
            "Owner role cannot be changed"
        );
    }

    member.role = role;

    await member.save();

    return member.populate(
        "user",
        "name email avatar"
    );
};
//remove member
const removeMember = async (
    memberId,
    ownerId
) => {

    const member = await WorkspaceMember.findById(memberId);

    if (!member) {
        throw new ApiError(
            404,
            "Member not found"
        );
    }

    const workspace = await Workspace.findById(
        member.workspace
    );

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    if (
        workspace.owner.toString() !==
        ownerId.toString()
    ) {
        throw new ApiError(
            403,
            "Only owner can remove members"
        );
    }

    if (member.role === "owner") {
        throw new ApiError(
            400,
            "Owner cannot be removed"
        );
    }

    await WorkspaceMember.findByIdAndDelete(
        memberId
    );
   await activityLogService.createLog({
    workspace: workspace._id,
    user: currentUserId,
    action: "MEMBER_REMOVED",
    entityType: "member",
    entityId: member._id,
    message: "Removed a member",
});
    return true;
};
//reject invitaton
const rejectInvitation = async (
    invitationId,
    userEmail
) => {

    const invitation =
        await WorkspaceInvitation.findById(
            invitationId
        );

    if (!invitation) {
        throw new ApiError(
            404,
            "Invitation not found"
        );
    }

    if (
        invitation.email !== userEmail
    ) {
        throw new ApiError(
            403,
            "Unauthorized"
        );
    }

    if (
        invitation.status !== "pending"
    ) {
        throw new ApiError(
            400,
            "Invitation already processed"
        );
    }

    invitation.status = "rejected";

    await invitation.save();

    return invitation;
};
export default {
    inviteMember,
    acceptInvitation,
    getWorkspaceMembers,
    updateMemberRole,
    removeMember,
    rejectInvitation,
};