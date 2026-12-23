import api from "./api";

const getGroup = async (workspaceId) => {
    const response = await api.get(
        `/group-chats/${workspaceId}`
    );

    return response.data;
};

const getMessages = async (workspaceId) => {
    const response = await api.get(
        `/group-chats/${workspaceId}/messages`
    );

    return response.data;
};

const sendMessage = async (
    workspaceId,
    content
) => {
    const response = await api.post(
        `/group-chats/${workspaceId}/messages`,
        {
            content,
        }
    );

    return response.data;
};

const syncMembers = async (workspaceId) => {
    const response = await api.patch(
        `/group-chats/${workspaceId}/members`
    );

    return response.data;
};

export default {
    getGroup,
    getMessages,
    sendMessage,
    syncMembers,
};