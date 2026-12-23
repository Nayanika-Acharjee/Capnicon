import { useAuth } from "../../context/AuthContext";

const Topbar = () => {
    const { user } = useAuth();

    return (
        <header className="flex h-16 items-center justify-between border-b border-gray-800 bg-gray-950 px-6">

            <div>
                <p className="text-sm text-gray-500">
                    Welcome back
                </p>
            </div>

            <div className="flex items-center gap-4">

                <button
                    className="relative flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-800 hover:text-white"
                    title="Notifications"
                >
                    🔔
                </button>

                <div className="hidden h-6 w-px bg-gray-800 sm:block" />

                <div className="flex items-center gap-3">

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-400">
                        {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="hidden sm:block">

                        <p className="text-sm font-medium text-white">
                            {user?.name || "User"}
                        </p>

                    </div>

                </div>

            </div>

        </header>
    );
};

export default Topbar;