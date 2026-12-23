
import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import ProtectedRoute from "./ProtectedRoute";
import AppLayout from "../layouts/AppLayout";

import Dashboard from "../pages/dashboard/Dashboard";
import ProjectsPage from "../pages/projects/Projects";
import ProjectDetails from "../pages/projects/ProjectDetails";

import Workspace from "../pages/workspaces/workspaces";
import WorkspaceDetails from "../pages/workspaces/WorkspaceDetails";
import Chat from "../pages/workspaces/Chat";
import MemberChat from "../pages/workspaces/MemberChat";
import Documents from "../pages/workspaces/Documents";
import InvitationAccept from "../pages/workspaces/InvitationAccept";

import ProfileSettings from "../pages/ProfileSettings";

const Tasks = () => (
    <div>
        <h1 className="text-3xl font-bold text-white">
            Tasks
        </h1>

        <p className="mt-2 text-gray-400">
            Your tasks will appear here.
        </p>
    </div>
);

const Activity = () => (
    <div>
        <h1 className="text-3xl font-bold text-white">
            Activity
        </h1>

        <p className="mt-2 text-gray-400">
            Your recent activity will appear here.
        </p>
    </div>
);

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public routes */}

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* Protected application */}

                <Route element={<ProtectedRoute />}>

                    <Route element={<AppLayout />}>

                        {/* Dashboard */}

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        {/* Workspaces */}

                        <Route
                            path="/workspaces"
                            element={<Workspace />}
                        />

                        <Route
                            path="/workspaces/:workspaceId/chats/:chatId"
                            element={<Chat />}
                        />

                        <Route
                            path="/workspaces/:workspaceId/member-chat"
                            element={<MemberChat />}
                        />

                        <Route
                            path="/workspaces/:workspaceId/documents"
                            element={<Documents />}
                        />

                        <Route
                            path="/workspaces/:workspaceId"
                            element={<WorkspaceDetails />}
                        />

                        {/* Projects */}

                        <Route
                            path="/projects"
                            element={<ProjectsPage />}
                        />

                        <Route
                            path="/projects/:projectId"
                            element={<ProjectDetails />}
                        />

                        {/* Tasks */}

                        <Route
                            path="/tasks"
                            element={<Tasks />}
                        />

                        {/* Activity */}

                        <Route
                            path="/activity"
                            element={<Activity />}
                        />

                        {/* Account settings */}

                        <Route
                            path="/settings"
                            element={<ProfileSettings />}
                        />

                    </Route>

                </Route>

                {/* Invitation acceptance requires login */}

                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/invitations/:invitationId"
                        element={<InvitationAccept />}
                    />
                </Route>

                {/* Default routes */}

                <Route
                    path="/"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />

            </Routes>
        </BrowserRouter>
    );
};

export default AppRoutes;