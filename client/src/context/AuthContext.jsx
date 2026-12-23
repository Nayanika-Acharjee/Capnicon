import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import authService from "../services/auth.service";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check existing login session
    const fetchCurrentUser = async () => {

        try {

            const response =
                await authService.getCurrentUser();

            console.log(
                "CURRENT USER:",
                response
            );

            setUser(response?.data || null);

        } catch (error) {

            console.log(
                "No active session"
            );

            setUser(null);

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {

        fetchCurrentUser();

    }, []);

    // LOGIN
    const login = async (credentials) => {

        const response =
            await authService.login(credentials);

        console.log(
            "LOGIN RESPONSE:",
            response
        );

        // Don't blindly trust the login response.
        // Verify the session by fetching the current user.

        await fetchCurrentUser();

        return response;
    };

    // REGISTER
    const register = async (data) => {

        const response =
            await authService.register(data);

        console.log(
            "REGISTER RESPONSE:",
            response
        );

        return response;
    };

    // LOGOUT
    const logout = async () => {

        try {

            await authService.logout();

        } finally {

            setUser(null);

        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                fetchCurrentUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {

        throw new Error(
            "useAuth must be used inside AuthProvider"
        );

    }

    return context;
};