import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navigation = [
    { name: "Dashboard", path: "/dashboard", icon: "⌂" },
    { name: "Workspaces", path: "/workspaces", icon: "▣" },
    { name: "Projects", path: "/projects", icon: "◈" },
    { name: "Tasks", path: "/tasks", icon: "✓" },
    { name: "Activity", path: "/activity", icon: "◷" },
    { name: "Settings", path: "/settings", icon: "⚙" },
];

const AppLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [searchOpen, setSearchOpen] = useState(false);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const currentPage =
        navigation.find((item) =>
            location.pathname.startsWith(item.path)
        )?.name || "Dashboard";

    const firstLetter =
        user?.name?.charAt(0)?.toUpperCase() || "U";

    const filteredNavigation = useMemo(() => {
        return navigation.filter((item) =>
            item.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery]);

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const openSearch = () => {
        setNotificationOpen(false);
        setSearchOpen(true);
    };

    const closePanels = () => {
        setSearchOpen(false);
        setNotificationOpen(false);
        setSearchQuery("");
    };

    const handleNavigation = (path) => {
        navigate(path);
        closePanels();
    };

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (
                event.key === "/" &&
                !["INPUT", "TEXTAREA"].includes(
                    document.activeElement?.tagName
                )
            ) {
                event.preventDefault();
                openSearch();
            }

            if (event.key === "Escape") {
                closePanels();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    useEffect(() => {
        closePanels();
    }, [location.pathname]);

    return (
        <div className="min-h-screen bg-[#09090b] text-white">

            {/* SIDEBAR */}
            <aside className="fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.06] bg-[#0d0d10]">

                <div className="flex h-[72px] items-center border-b border-white/[0.06] px-6">
                    <NavLink to="/dashboard" className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold shadow-lg shadow-indigo-500/20">
                            C
                        </div>

                        <div>
                            <p className="text-[17px] font-semibold tracking-tight text-white">
                                Capnicon
                            </p>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-gray-600">
                                Workspace
                            </p>
                        </div>
                    </NavLink>
                </div>

                <div className="flex-1 px-3 py-6">
                    <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-600">
                        Workspace
                    </p>

                    <nav className="space-y-1">
                        {navigation
                            .filter((item) => item.name !== "Settings")
                            .map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                                            isActive
                                                ? "bg-indigo-500/10 text-indigo-400 shadow-sm"
                                                : "text-gray-500 hover:bg-white/[0.04] hover:text-gray-200"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <span
                                                className={`flex h-8 w-8 items-center justify-center rounded-lg text-base transition ${
                                                    isActive
                                                        ? "bg-indigo-500/15 text-indigo-400"
                                                        : "bg-white/[0.03] text-gray-600 group-hover:text-gray-300"
                                                }`}
                                            >
                                                {item.icon}
                                            </span>

                                            <span>{item.name}</span>

                                            {isActive && (
                                                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            ))}
                    </nav>

                    <div className="mt-8">
                        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-600">
                            Quick access
                        </p>

                        <NavLink
                            to="/projects"
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-500 transition hover:bg-white/[0.04] hover:text-gray-200"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03]">
                                +
                            </span>
                            New project
                        </NavLink>
                    </div>
                </div>

                {/* USER */}
                <div className="border-t border-white/[0.06] p-3">
                    <div className="rounded-xl bg-white/[0.025] p-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white">
                                {firstLetter}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-gray-200">
                                    {user?.name || "User"}
                                </p>
                                <p className="truncate text-[11px] text-gray-600">
                                    {user?.email || "No email"}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs text-gray-600 transition hover:bg-red-500/10 hover:text-red-400"
                        >
                            <span>↪</span>
                            Sign out
                        </button>
                    </div>
                </div>
            </aside>

            {/* MAIN */}
            <div className="ml-[260px] min-h-screen">

                {/* TOPBAR */}
                <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between border-b border-white/[0.06] bg-[#09090b]/90 px-8 backdrop-blur-xl">

                    <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-gray-600">
                            Workspace
                        </p>
                        <h1 className="mt-0.5 text-lg font-semibold tracking-tight text-white">
                            {currentPage}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">

                        {/* SEARCH BUTTON */}
                        <button
                            onClick={openSearch}
                            className="hidden h-9 items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 text-xs text-gray-500 transition hover:border-indigo-500/40 hover:text-white md:flex"
                        >
                            <span className="text-base">⌕</span>
                            <span>Search</span>
                            <span className="ml-4 rounded border border-white/[0.08] px-1.5 py-0.5 text-[9px]">
                                /
                            </span>
                        </button>

                        {/* NOTIFICATION BUTTON */}
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setSearchOpen(false);
                                    setNotificationOpen((previous) => !previous);
                                }}
                                className={`relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] text-gray-400 transition hover:bg-white/[0.07] hover:text-white ${
                                    notificationOpen ? "border-indigo-500/40 text-white" : ""
                                }`}
                                title="Notifications"
                                aria-label="Open notifications"
                            >
                                <span className="text-sm">🔔</span>
                            </button>

                            {notificationOpen && (
                                <div className="absolute right-0 top-12 z-50 w-[310px] overflow-hidden rounded-xl border border-white/[0.08] bg-[#151519] shadow-2xl shadow-black/50">

                                    <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
                                        <div>
                                            <h3 className="text-sm font-semibold text-white">
                                                Notifications
                                            </h3>
                                            <p className="text-[11px] text-gray-500">
                                                Your workspace updates
                                            </p>
                                        </div>
                                        <span className="text-lg">🔔</span>
                                    </div>

                                    <div className="px-4 py-8 text-center">
                                        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/10 text-xl">
                                            ✨
                                        </div>
                                        <p className="text-sm font-medium text-gray-300">
                                            You're all caught up!
                                        </p>
                                        <p className="mt-1 text-xs text-gray-600">
                                            New workspace updates will appear here.
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => handleNavigation("/activity")}
                                        className="w-full border-t border-white/[0.06] px-4 py-3 text-xs font-medium text-indigo-400 transition hover:bg-white/[0.03]"
                                    >
                                        View workspace activity →
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* AVATAR */}
                        <button
                            onClick={() => navigate("/settings")}
                            title="Profile settings"
                            className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-xs font-semibold text-gray-300 transition hover:border-indigo-500/40 hover:text-white sm:flex"
                        >
                            {firstLetter}
                        </button>
                    </div>
                </header>

                {/* CONTENT */}
                <main className="min-h-[calc(100vh-72px)] px-6 py-8 md:px-8 lg:px-10">
                    <div className="mx-auto w-full max-w-[1400px]">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* SEARCH MODAL */}
            {searchOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[15vh] backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closePanels();
                        }
                    }}
                >
                    <div className="w-full max-w-[520px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#151519] shadow-2xl shadow-black/60">

                        <div className="flex items-center gap-3 border-b border-white/[0.07] px-5">
                            <span className="text-xl text-gray-500">⌕</span>

                            <input
                                autoFocus
                                type="text"
                                value={searchQuery}
                                onChange={(event) => setSearchQuery(event.target.value)}
                                placeholder="Search pages..."
                                className="h-14 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                            />

                            <button
                                onClick={closePanels}
                                className="rounded-md border border-white/[0.08] px-2 py-1 text-[10px] text-gray-500 hover:text-white"
                            >
                                ESC
                            </button>
                        </div>

                        <div className="p-3">
                            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-600">
                                Navigation
                            </p>

                            {filteredNavigation.length > 0 ? (
                                filteredNavigation.map((item) => (
                                    <button
                                        key={item.path}
                                        onClick={() => handleNavigation(item.path)}
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-gray-400 transition hover:bg-indigo-500/10 hover:text-white"
                                    >
                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.04] text-base">
                                            {item.icon}
                                        </span>

                                        <span className="flex-1">
                                            {item.name}
                                        </span>

                                        <span className="text-xs text-gray-600">
                                            →
                                        </span>
                                    </button>
                                ))
                            ) : (
                                <div className="px-3 py-8 text-center">
                                    <p className="text-sm text-gray-400">
                                        No matching pages found.
                                    </p>
                                    <p className="mt-1 text-xs text-gray-600">
                                        Try another search term.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="border-t border-white/[0.06] px-5 py-3">
                            <p className="text-[10px] text-gray-600">
                                Search and navigate anywhere in Capnicon.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppLayout;