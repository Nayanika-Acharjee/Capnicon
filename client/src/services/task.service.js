import api from "./api";

const getProjectTasks = async (projectId) => {
    const response = await api.get(
        `/tasks/project/${projectId}`
    );

    return response.data;
};

const getListTasks = async (listId) => {
    const response = await api.get(
        `/tasks/list/${listId}`
    );

    return response.data;
};

const getTaskById = async (taskId) => {
    const response = await api.get(
        `/tasks/${taskId}`
    );

    return response.data;
};

const createTask = async (data) => {
    const response = await api.post(
        "/tasks",
        data
    );

    return response.data;
};

const updateTask = async (taskId, data) => {
    const response = await api.patch(
        `/tasks/${taskId}`,
        data
    );

    return response.data;
};

const deleteTask = async (taskId) => {
    const response = await api.delete(
        `/tasks/${taskId}`
    );

    return response.data;
};

const archiveTask = async (taskId) => {
    const response = await api.patch(
        `/tasks/${taskId}/archive`
    );

    return response.data;
};

const restoreTask = async (taskId) => {
    const response = await api.patch(
        `/tasks/${taskId}/restore`
    );

    return response.data;
};

const moveTask = async (taskId, listId) => {
    const response = await api.patch(
        `/tasks/${taskId}/move`,
        { listId }
    );

    return response.data;
};

export default {
    getProjectTasks,
    getListTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    archiveTask,
    restoreTask,
    moveTask,
};