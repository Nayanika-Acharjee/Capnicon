
import api from "./api";

const getMyWorkspaces = async () => {
    const response = await api.get("/workspaces");
    return response.data;
};

const getWorkspaceById = async (workspaceId) => {
    const response = await api.get(
        `/workspaces/${workspaceId}`
    );

    return response.data;
};

const createWorkspace = async (data) => {
    const response = await api.post(
        "/workspaces",
        data
    );

    return response.data;
};

// Get workspace members
const getWorkspaceMembers = async (workspaceId) => {
    const response = await api.get(
        `/workspace-members/${workspaceId}`
    );

    return response.data;
};

// Invite a member
const inviteMember = async (workspaceId, data) => {
    const response = await api.post(
        `/workspace-members/${workspaceId}/invite`,
        data
    );

    return response.data;
};

// Accept an invitation
const acceptInvitation = async (invitationId) => {
    const response = await api.post(
        `/workspace-members/invitations/${invitationId}/accept`
    );

    return response.data;
};

// Remove a member
const removeMember = async (memberId) => {
    const response = await api.delete(
        `/workspace-members/${memberId}`
    );

    return response.data;
};

// Update member role
const updateMemberRole = async (memberId, role) => {
    const response = await api.patch(
        `/workspace-members/${memberId}/role`,
        { role }
    );

    return response.data;
};

export default {
    getMyWorkspaces,
    getWorkspaceById,
    createWorkspace,
    getWorkspaceMembers,
    inviteMember,
    acceptInvitation,
    removeMember,
    updateMemberRole,
};
