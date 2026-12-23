import api from "./api";

const getWorkspaceDashboard = async (workspaceId) => {
    const response = await api.get(
        `/dashboard/workspace/${workspaceId}`
    );

    return response.data;
};

export default {
    getWorkspaceDashboard,
};