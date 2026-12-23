
import api from "./api";

const register = async (data) => {
    const response = await api.post("/auth/register", data);
    return response.data;
};

const login = async (data) => {
    const response = await api.post("/auth/login", data);
    return response.data;
};

const logout = async () => {
    const response = await api.post("/auth/logout");
    return response.data;
};

const getCurrentUser = async () => {
    const response = await api.get("/auth/me");
    return response.data;
};

const updateProfile = async (data) => {
    const response = await api.patch("/auth/profile", data);
    return response.data;
};

const uploadAvatar = async (file) => {
    const formData = new FormData();
    formData.append("avatar", file);

    const response = await api.post(
        "/auth/avatar",
        formData
    );

    return response.data;
};

const changePassword = async (data) => {
    const response = await api.patch(
        "/auth/change-password",
        data
    );

    return response.data;
};

export default {
    register,
    login,
    logout,
    getCurrentUser,
    updateProfile,
    uploadAvatar,
    changePassword,
};
