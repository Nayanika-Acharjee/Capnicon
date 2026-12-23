
import api from "./api";
import workspaceService from "./workspace.service";

const getProjects = async () => {
    const response = await api.get("/projects");
    return response.data;
};

const getProjectById = async (projectId) => {
    const response = await api.get(
        `/projects/${projectId}`
    );

    return response.data;
};

const createProject = async (data) => {
    let workspaceId = data.workspaceId;

    if (!workspaceId) {
        const workspaceResponse =
            await workspaceService.getMyWorkspaces();

        const workspaces =
            workspaceResponse?.data || [];

        if (workspaces.length === 0) {
            throw new Error(
                "Create a workspace before creating a project."
            );
        }

        workspaceId = workspaces[0]._id;
    }

    const response = await api.post("/projects", {
        ...data,
        workspaceId,
    });

    return response.data;
};

const updateProject = async (projectId, data) => {
    const response = await api.patch(
        `/projects/${projectId}`,
        data
    );

    return response.data;
};

const deleteProject = async (projectId) => {
    const response = await api.delete(
        `/projects/${projectId}`
    );

    return response.data;
};

export default {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
};