import { useEffect, useState } from "react";

import dashboardService from "../../services/dashboard.service";

import StatCard from "./StatCard";
import RecentTasks from "./RecentTasks";
import RecentActivity from "./RecentActivity";

const Dashboard = () => {

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Temporary workspace ID for testing
    const workspaceId = "6a662cc90df460086c51f6e1";

    useEffect(() => {

        const loadDashboard = async () => {

            try {

                setLoading(true);
                setError("");

                const response =
                    await dashboardService.getWorkspaceDashboard(
                        workspaceId
                    );

                console.log(
                    "DASHBOARD RESPONSE:",
                    response
                );

                setDashboard(response?.data || null);

            } catch (error) {

                console.error(
                    "DASHBOARD ERROR:",
                    error.response?.data || error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load dashboard"
                );

            } finally {

                setLoading(false);

            }
        };

        loadDashboard();

    }, []);

    if (loading) {

        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-950">

                <div className="text-center">

                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-700 border-t-indigo-500" />

                    <p className="mt-4 text-sm text-gray-500">
                        Loading dashboard...
                    </p>

                </div>

            </div>
        );
    }

    if (error) {

        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-950 px-4">

                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">

                    <h2 className="text-lg font-semibold text-red-400">
                        Something went wrong
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        {error}
                    </p>

                </div>

            </div>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        workspace,
        stats,
        recentTasks,
        recentActivity,
    } = dashboard;

    return (
        <div className="min-h-screen bg-gray-950 text-white">

            <main className="mx-auto max-w-7xl px-6 py-8">

                {/* Header */}

                <div className="mb-8">

                    <p className="text-sm text-indigo-400">
                        {workspace?.icon || "📁"}{" "}
                        {workspace?.title || "Workspace"}
                    </p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight">
                        Dashboard
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Here's what's happening in your workspace.
                    </p>

                </div>

                {/* Main Stats */}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    <StatCard
                        title="Projects"
                        value={stats?.projects || 0}
                        description="Total projects"
                    />

                    <StatCard
                        title="Tasks"
                        value={stats?.tasks || 0}
                        description="Total active tasks"
                    />

                    <StatCard
                        title="Completed"
                        value={stats?.completed || 0}
                        description="Completed tasks"
                    />

                    <StatCard
                        title="Members"
                        value={stats?.members || 0}
                        description="Workspace members"
                    />

                </div>

                {/* Task Status */}

                <div className="mt-6 grid gap-4 sm:grid-cols-3">

                    <StatCard
                        title="To Do"
                        value={stats?.todo || 0}
                    />

                    <StatCard
                        title="In Progress"
                        value={stats?.inProgress || 0}
                    />

                    <StatCard
                        title="Archived"
                        value={stats?.archived || 0}
                    />

                </div>

                {/* Recent Sections */}

                <div className="mt-8 grid gap-6 lg:grid-cols-2">

                    <RecentTasks
                        tasks={recentTasks}
                    />

                    <RecentActivity
                        activities={recentActivity}
                    />

                </div>

            </main>

        </div>
    );
};

export default Dashboard;