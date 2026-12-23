import api from "./api";

// Get all documents for a workspace
const getDocuments = async (workspaceId) => {
    const response = await api.get(
        `/documents/${workspaceId}`
    );

    return response.data;
};

// Upload a document
const uploadDocument = async (
    workspaceId,
    file
) => {
    const formData = new FormData();

    formData.append("file", file);

    const response = await api.post(
        `/documents/${workspaceId}`,
        formData
    );

    return response.data;
};

// Delete a document
const deleteDocument = async (
    documentId
) => {
    const response = await api.delete(
        `/documents/${documentId}`
    );

    return response.data;
};

export default {
    getDocuments,
    uploadDocument,
    deleteDocument,
};