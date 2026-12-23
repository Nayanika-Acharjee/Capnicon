import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Sidebar = () => {
    const { user, logout } = useAuth();

    const navItems = [
        {
            label: "Dashboard",
            path: "/dashboard",
            icon: "⌂",
        },
        {
            label: "Projects",
            path: "/projects",
            icon: "▣",
        },
        {
            label: "Tasks",
            path: "/tasks",
            icon: "✓",
        },
        {
            label: "Notifications",
            path: "/notifications",
            icon: "♢",
        },
    ];

    const handleLogout = async () => {
        try {
            await logout();
        } finally {
            window.location.href = "/login";
        }
    };

    return (
        <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-gray-800 bg-gray-900">

            {/* Logo */}

            <div className="flex h-16 items-center border-b border-gray-800 px-6">

                <div className="flex items-center gap-3">

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white">
                        C
                    </div>

                    <span className="text-lg font-bold text-white">
                        Capnicon
                    </span>

                </div>

            </div>

            {/* Navigation */}

            <nav className="flex-1 space-y-1 px-3 py-5">

                {navItems.map((item) => (

                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                isActive
                                    ? "bg-indigo-600/10 text-indigo-400"
                                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                            }`
                        }
                    >

                        <span className="w-5 text-center text-base">
                            {item.icon}
                        </span>

                        {item.label}

                    </NavLink>

                ))}

            </nav>

            {/* User */}

            <div className="border-t border-gray-800 p-4">

                <div className="mb-3 flex items-center gap-3">

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-400">
                        {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0">

                        <p className="truncate text-sm font-medium text-white">
                            {user?.name || "User"}
                        </p>

                        <p className="truncate text-xs text-gray-500">
                            {user?.email || ""}
                        </p>

                    </div>

                </div>

                <button
                    onClick={handleLogout}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-400 transition hover:bg-gray-800 hover:text-red-400"
                >
                    🚪 Logout
                </button>

            </div>

        </aside>
    );
};

export default Sidebar;