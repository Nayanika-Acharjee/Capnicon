
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/api/v1",
    withCredentials: true,
});

// Automatically refresh access token when it expires
api.interceptors.response.use(
    (response) => {
        return response;
    },

    async (error) => {
        const originalRequest = error.config;

        // If access token expired, try refreshing it
        if (
            error.response?.status === 401 &&
            error.response?.data?.message === "Access token expired" &&
            originalRequest &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true;

            try {
                // Get a new access token
                await axios.post(
                    "http://localhost:5000/api/v1/auth/refresh-token",
                    {},
                    {
                        withCredentials: true,
                    }
                );

                // Retry original request
                return api(originalRequest);
            } catch (refreshError) {
                console.error(
                    "REFRESH TOKEN ERROR:",
                    refreshError.response?.data || refreshError
                );

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
