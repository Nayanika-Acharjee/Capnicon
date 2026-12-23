import api from "./api";

const getProjectLists = async (projectId) => {
    const response = await api.get(
        `/lists/project/${projectId}`
    );

    return response.data;
};

const createList = async (data) => {
    const response = await api.post(
        "/lists",
        data
    );

    return response.data;
};

const updateList = async (listId, data) => {
    const response = await api.patch(
        `/lists/${listId}`,
        data
    );

    return response.data;
};

const deleteList = async (listId) => {
    const response = await api.delete(
        `/lists/${listId}`
    );

    return response.data;
};

export default {
    getProjectLists,
    createList,
    updateList,
    deleteList,
};