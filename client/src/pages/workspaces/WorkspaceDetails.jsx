
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import workspaceService from "../../services/workspace.service";
import chatService from "../../services/chat.service";

const navigation = [
    { id: "overview", label: "Overview", icon: "◉" },
    { id: "chats", label: "Chats", icon: "💬" },
    { id: "documents", label: "Documents", icon: "📄" },
    { id: "projects", label: "Projects", icon: "📋" },
    { id: "tasks", label: "Tasks", icon: "✅" },
    { id: "members", label: "Members", icon: "👥" },
    { id: "activity", label: "Activity", icon: "📊" },
];

const WorkspaceDetails = () => {
    const { workspaceId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [workspace, setWorkspace] = useState(null);
    const [chats, setChats] = useState([]);
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [aiMessage, setAiMessage] = useState("");
    const [activeSection, setActiveSection] = useState("overview");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [inviteOpen, setInviteOpen] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteLoading, setInviteLoading] = useState(false);
    const [inviteError, setInviteError] = useState("");
    const [inviteSuccess, setInviteSuccess] = useState("");
    const [memberActionError, setMemberActionError] = useState("");

    const loadMembers = async () => {
        const response =
            await workspaceService.getWorkspaceMembers(workspaceId);

        setMembers(response?.data || []);
    };

    useEffect(() => {
        let active = true;

        const loadWorkspace = async () => {
            try {
                setLoading(true);
                setError("");

                const workspaceResponse =
                    await workspaceService.getWorkspaceById(workspaceId);

                if (!active) return;

                setWorkspace(workspaceResponse?.data || null);

                // Load AI conversations
                try {
                    const chatsResponse =
                        await chatService.getChats(workspaceId);

                    if (active) {
                        setChats(chatsResponse?.data || []);
                    }
                } catch (chatError) {
                    console.error(
                        "AI CHATS ERROR:",
                        chatError.response?.data || chatError
                    );

                    if (active) setChats([]);
                }

                // Load workspace members
                try {
                    const membersResponse =
                        await workspaceService.getWorkspaceMembers(workspaceId);

                    if (active) {
                        setMembers(membersResponse?.data || []);
                    }
                } catch (memberError) {
                    console.error(
                        "MEMBERS ERROR:",
                        memberError.response?.data || memberError
                    );

                    if (active) setMembers([]);
                }
            } catch (loadError) {
                console.error(
                    "WORKSPACE DETAILS ERROR:",
                    loadError.response?.data || loadError
                );

                if (active) {
                    setError(
                        loadError.response?.data?.message ||
                        "Failed to load workspace"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadWorkspace();

        return () => {
            active = false;
        };
    }, [workspaceId]);

    const isOwner = Boolean(
        workspace &&
        user &&
        String(workspace.owner?._id || workspace.owner) ===
            String(user._id)
    );

    const handleNavigation = (section) => {
        setSidebarOpen(false);

        if (section === "documents") {
            navigate(`/workspaces/${workspaceId}/documents`);
            return;
        }

        if (section === "projects") {
            navigate("/projects");
            return;
        }

        if (section === "tasks") {
            navigate("/tasks");
            return;
        }

        if (section === "activity") {
            navigate("/activity");
            return;
        }

        setActiveSection(section);
    };

    // Create new AI conversation
    const handleNewChat = async () => {
        try {
            const response =
                await chatService.createBackendChat(workspaceId);

            const newChat = response.data;

            setChats((previous) => [
                newChat,
                ...previous,
            ]);

            navigate(
                `/workspaces/${workspaceId}/chats/${newChat._id}`
            );
        } catch (chatError) {
            console.error(
                "CREATE CHAT ERROR:",
                chatError.response?.data || chatError
            );

            setError(
                chatError.response?.data?.message ||
                "Could not create a conversation."
            );
        }
    };

    // Open workspace group chat
    const handleMemberChat = () => {
        navigate(
            `/workspaces/${workspaceId}/member-chat`
        );
    };

    // Open AI conversation
    const openChat = (chatId) => {
        navigate(
            `/workspaces/${workspaceId}/chats/${chatId}`
        );
    };

    // Send message from overview
    const handleOverviewSend = async () => {
        if (!aiMessage.trim()) return;

        try {
            const response =
                await chatService.createBackendChat(workspaceId);

            const newChat = response.data;

            sessionStorage.setItem(
                `capnicon_initial_message_${newChat._id}`,
                aiMessage.trim()
            );

            setAiMessage("");

            navigate(
                `/workspaces/${workspaceId}/chats/${newChat._id}`
            );
        } catch (chatError) {
            console.error(
                "CREATE AI CHAT ERROR:",
                chatError.response?.data || chatError
            );

            setError(
                chatError.response?.data?.message ||
                "Could not start an AI conversation."
            );
        }
    };

    // Invite a new workspace member
    const handleInviteMember = async (event) => {
        event.preventDefault();

        setInviteError("");
        setInviteSuccess("");

        if (!inviteEmail.trim()) {
            setInviteError("Please enter an email address.");
            return;
        }

        try {
            setInviteLoading(true);

            await workspaceService.inviteMember(workspaceId, {
                email: inviteEmail.trim().toLowerCase(),
                role: "member",
            });

            setInviteSuccess(
                `Invitation sent to ${inviteEmail.trim()}.`
            );

            setInviteEmail("");
            setInviteOpen(false);
        } catch (inviteRequestError) {
            setInviteError(
                inviteRequestError.response?.data?.message ||
                "Could not send the invitation. Please try again."
            );
        } finally {
            setInviteLoading(false);
        }
    };

    // Remove a workspace member
    const handleRemoveMember = async (memberId, memberName) => {
        const confirmed = window.confirm(
            `Remove ${memberName} from this workspace?`
        );

        if (!confirmed) return;

        try {
            setMemberActionError("");

            await workspaceService.removeMember(memberId);

            await loadMembers();
        } catch (removeError) {
            setMemberActionError(
                removeError.response?.data?.message ||
                "Could not remove this member."
            );
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center bg-gray-950 text-white">
                <div className="text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-700 border-t-indigo-500" />

                    <p className="mt-4 text-sm text-gray-500">
                        Loading workspace...
                    </p>
                </div>
            </div>
        );
    }

    if (error && !workspace) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center bg-gray-950 px-6 text-white">
                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
                    <h2 className="text-lg font-semibold text-red-400">
                        Something went wrong
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        {error}
                    </p>

                    <button
                        onClick={() => navigate("/workspaces")}
                        className="mt-5 rounded-lg bg-gray-800 px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
                    >
                        Back to workspaces
                    </button>
                </div>
            </div>
        );
    }

    if (!workspace) return null;

    const sectionTitle =
        navigation.find((item) => item.id === activeSection)?.label ||
        "Overview";

    return (
        <div className="relative flex min-h-[calc(100vh-72px)] bg-gray-950 text-white">

            {/* Mobile sidebar backdrop */}

            {sidebarOpen && (
                <button
                    aria-label="Close workspace menu"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                />
            )}

            {/* ================= SIDEBAR ================= */}

            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    flex w-72 shrink-0 flex-col
                    border-r border-gray-800 bg-gray-950
                    transition-transform duration-200
                    lg:sticky lg:top-0 lg:h-[calc(100vh-72px)]
                    lg:translate-x-0
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                `}
            >

                {/* Workspace Header */}

                <div className="flex items-center justify-between border-b border-gray-800 p-5">

                    <div className="flex min-w-0 items-center gap-3">

                        <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                            style={{
                                backgroundColor: workspace.color
                                    ? `${workspace.color}20`
                                    : "rgba(99,102,241,0.1)",
                            }}
                        >
                            {workspace.icon || "📁"}
                        </div>

                        <div className="min-w-0">
                            <h1 className="truncate text-sm font-semibold">
                                {workspace.title}
                            </h1>

                            <p className="mt-0.5 text-xs text-gray-500">
                                Workspace
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg px-2 py-1 text-gray-500 hover:bg-gray-800 hover:text-white lg:hidden"
                        aria-label="Close menu"
                    >
                        ✕
                    </button>

                </div>

                {/* Navigation */}

                <div className="flex-1 overflow-y-auto p-4">

                    <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-600">
                        Workspace
                    </p>

                    <nav className="space-y-1">

                        {navigation.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => handleNavigation(item.id)}
                                className={`
                                    flex w-full items-center gap-3
                                    rounded-xl px-3 py-2.5 text-left
                                    text-sm font-medium transition
                                    ${
                                        activeSection === item.id
                                            ? "bg-indigo-500/10 text-indigo-300"
                                            : "text-gray-400 hover:bg-gray-900 hover:text-white"
                                    }
                                `}
                            >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03]">
                                    {item.icon}
                                </span>

                                {item.label}

                                {item.id === "members" && (
                                    <span className="ml-auto rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-gray-400">
                                        {members.length}
                                    </span>
                                )}
                            </button>
                        ))}

                    </nav>

                    {/* Workspace Members Preview */}

                    <div className="mt-8">

                        <div className="flex items-center justify-between px-3 pb-2">

                            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-600">
                                Workspace members
                            </p>

                            <button
                                onClick={() => handleNavigation("members")}
                                className="text-xs text-indigo-400 hover:text-indigo-300"
                            >
                                View
                            </button>

                        </div>

                        <div className="space-y-1">

                            {members.length === 0 ? (
                                <p className="px-3 py-2 text-xs text-gray-700">
                                    No members found
                                </p>
                            ) : (
                                members.slice(0, 5).map((member) => {
                                    const person = member.user || {};

                                    return (
                                        <button
                                            key={member._id}
                                            onClick={handleMemberChat}
                                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-gray-900"
                                        >
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-500/10 text-sm">
                                                {person.avatar ? (
                                                    <img
                                                        src={person.avatar}
                                                        alt=""
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    person.name
                                                        ?.charAt(0)
                                                        ?.toUpperCase() || "👤"
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm text-gray-400">
                                                    {person.name || "Member"}
                                                </p>

                                                <p className="text-[10px] capitalize text-gray-600">
                                                    {member.role || "member"}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })
                            )}

                        </div>

                    </div>

                </div>

                {/* Sidebar Bottom */}

                <div className="border-t border-gray-800 p-4">

                    <button
                        onClick={() => handleNavigation("settings")}
                        className={`
                            flex w-full items-center gap-3 rounded-xl
                            px-3 py-2.5 text-sm transition
                            ${
                                activeSection === "settings"
                                    ? "bg-indigo-500/10 text-indigo-300"
                                    : "text-gray-400 hover:bg-gray-900 hover:text-white"
                            }
                        `}
                    >
                        <span>⚙️</span>
                        Workspace Settings
                    </button>

                    <button
                        onClick={() => navigate("/workspaces")}
                        className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-500 transition hover:bg-gray-900 hover:text-white"
                    >
                        <span>←</span>
                        All workspaces
                    </button>

                </div>

            </aside>

            {/* ================= MAIN ================= */}

            <main className="flex min-w-0 flex-1 flex-col">

                {/* Top Bar */}

                <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-gray-800 bg-gray-950/95 px-4 py-3 backdrop-blur md:px-6">

                    <div className="flex min-w-0 items-center gap-3">

                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-800 text-gray-300 hover:bg-gray-900 lg:hidden"
                            aria-label="Open workspace menu"
                        >
                            ☰
                        </button>

                        <div className="min-w-0">
                            <h2 className="text-sm font-semibold">
                                {sectionTitle}
                            </h2>

                            <p className="max-w-[55vw] truncate text-xs text-gray-600">
                                {workspace.description || "Your workspace"}
                            </p>
                        </div>

                    </div>

                    <div className="flex shrink-0 items-center gap-2">

                        <button
                            onClick={handleMemberChat}
                            className="hidden items-center gap-2 rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-xs text-gray-300 transition hover:border-gray-700 hover:bg-gray-800 sm:flex"
                        >
                            👥 <span>Workspace chat</span>
                        </button>

                        <button
                            onClick={() => handleNavigation("members")}
                            className="flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white transition hover:bg-indigo-500"
                        >
                            <span>+</span>
                            <span className="hidden sm:inline">Members</span>
                        </button>

                    </div>

                </header>

                {/* ================= CONTENT ================= */}

                <section className="flex-1 overflow-y-auto px-4 py-6 md:px-6 md:py-8">

                    <div className="mx-auto w-full max-w-5xl">

                        {/* ================= MEMBERS ================= */}

                        {activeSection === "members" && (
                            <div>

                                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
                                            Team
                                        </p>

                                        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                                            Workspace members
                                        </h1>

                                        <p className="mt-2 text-sm text-gray-500">
                                            Manage the people who can access and collaborate in this workspace.
                                        </p>
                                    </div>

                                    {isOwner && (
                                        <button
                                            onClick={() => {
                                                setInviteError("");
                                                setInviteSuccess("");
                                                setInviteOpen(true);
                                            }}
                                            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                                        >
                                            + Add member
                                        </button>
                                    )}

                                </div>

                                {inviteSuccess && (
                                    <p className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-400">
                                        {inviteSuccess}
                                    </p>
                                )}

                                {memberActionError && (
                                    <p className="mb-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
                                        {memberActionError}
                                    </p>
                                )}

                                <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900/60">

                                    <div className="flex items-center justify-between border-b border-gray-800 px-5 py-4">

                                        <div>
                                            <h3 className="text-sm font-semibold text-gray-100">
                                                People with access
                                            </h3>

                                            <p className="mt-1 text-xs text-gray-600">
                                                {members.length}{" "}
                                                {members.length === 1 ? "member" : "members"}
                                            </p>
                                        </div>

                                        <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
                                            {workspace.visibility || "private"}
                                        </span>

                                    </div>

                                    {members.length === 0 ? (
                                        <div className="px-6 py-12 text-center">
                                            <div className="text-3xl">👥</div>

                                            <p className="mt-3 text-sm font-medium text-gray-300">
                                                No members yet
                                            </p>

                                            <p className="mt-1 text-xs text-gray-600">
                                                Invite teammates to start collaborating.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-800">

                                            {members.map((member) => {
                                                const person = member.user || {};
                                                const memberName =
                                                    person.name ||
                                                    person.email ||
                                                    "Workspace member";

                                                return (
                                                    <div
                                                        key={member._id}
                                                        className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
                                                    >

                                                        <div className="flex min-w-0 flex-1 items-center gap-3">

                                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-sm font-semibold text-indigo-200">
                                                                {person.avatar ? (
                                                                    <img
                                                                        src={person.avatar}
                                                                        alt=""
                                                                        className="h-full w-full object-cover"
                                                                    />
                                                                ) : (
                                                                    memberName.charAt(0).toUpperCase()
                                                                )}
                                                            </div>

                                                            <div className="min-w-0">
                                                                <p className="truncate text-sm font-medium text-gray-200">
                                                                    {memberName}
                                                                </p>

                                                                <p className="truncate text-xs text-gray-500">
                                                                    {person.email || ""}
                                                                </p>
                                                            </div>

                                                        </div>

                                                        <div className="flex items-center justify-between gap-3 sm:justify-end">

                                                            <span
                                                                className={`
                                                                    rounded-full px-3 py-1
                                                                    text-[11px] font-medium capitalize
                                                                    ${
                                                                        member.role === "owner"
                                                                            ? "bg-indigo-500/10 text-indigo-300"
                                                                            : "bg-gray-800 text-gray-400"
                                                                    }
                                                                `}
                                                            >
                                                                {member.role || "member"}
                                                            </span>

                                                            {isOwner && member.role !== "owner" && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleRemoveMember(
                                                                            member._id,
                                                                            memberName
                                                                        )
                                                                    }
                                                                    className="rounded-lg px-3 py-1.5 text-xs text-red-400 transition hover:bg-red-500/10"
                                                                >
                                                                    Remove
                                                                </button>
                                                            )}

                                                        </div>

                                                    </div>
                                                );
                                            })}

                                        </div>
                                    )}

                                </div>

                                {!isOwner && (
                                    <p className="mt-4 text-xs text-gray-600">
                                        Only the workspace owner can invite or remove members.
                                    </p>
                                )}

                            </div>
                        )}

                        {/* ================= CHATS ================= */}

                        {activeSection === "chats" && (
                            <div>

                                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
                                            AI workspace
                                        </p>

                                        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                                            Conversations
                                        </h1>

                                        <p className="mt-2 text-sm text-gray-500">
                                            Your AI conversations in this workspace.
                                        </p>
                                    </div>

                                    <button
                                        onClick={handleNewChat}
                                        className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-500"
                                    >
                                        + New conversation
                                    </button>

                                </div>

                                {chats.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-gray-800 px-6 py-12 text-center">
                                        <div className="text-3xl">💬</div>

                                        <p className="mt-3 text-sm text-gray-400">
                                            No conversations yet
                                        </p>

                                        <p className="mt-1 text-xs text-gray-600">
                                            Start a new AI conversation to see it here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid gap-3 sm:grid-cols-2">

                                        {chats.map((chat) => (
                                            <button
                                                key={chat._id || chat.id}
                                                onClick={() =>
                                                    openChat(chat._id || chat.id)
                                                }
                                                className="rounded-2xl border border-gray-800 bg-gray-900 p-5 text-left transition hover:border-gray-700 hover:bg-gray-900/80"
                                            >
                                                <div className="flex items-start justify-between gap-3">

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium text-gray-200">
                                                            {chat.title || "New conversation"}
                                                        </p>

                                                        <p className="mt-2 text-xs text-gray-600">
                                                            {chat.messages?.length || 0} messages
                                                        </p>
                                                    </div>

                                                    <span className="text-gray-600">→</span>

                                                </div>
                                            </button>
                                        ))}

                                    </div>
                                )}

                            </div>
                        )}

                        {/* ================= SETTINGS ================= */}

                        {activeSection === "settings" && (
                            <div className="max-w-2xl">

                                <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
                                    Configuration
                                </p>

                                <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                                    Workspace settings
                                </h1>

                                <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900 p-5">

                                    <p className="text-xs text-gray-500">
                                        Workspace name
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-200">
                                        {workspace.title}
                                    </p>

                                    <p className="mt-5 text-xs text-gray-500">
                                        Description
                                    </p>

                                    <p className="mt-1 text-sm text-gray-300">
                                        {workspace.description || "No description provided."}
                                    </p>

                                    <p className="mt-5 text-xs text-gray-500">
                                        Visibility
                                    </p>

                                    <p className="mt-1 text-sm capitalize text-gray-300">
                                        {workspace.visibility || "private"}
                                    </p>

                                    {!isOwner && (
                                        <p className="mt-4 text-xs text-gray-600">
                                            Only the workspace owner can change workspace settings.
                                        </p>
                                    )}

                                </div>

                            </div>
                        )}

                        {/* ================= OVERVIEW ================= */}

                        {activeSection === "overview" && (
                            <>

                                {/* AI Hero */}

                                <div className="text-center">

                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-3xl">
                                        ✨
                                    </div>

                                    <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
                                        What are you working on?
                                    </h1>

                                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500">
                                        Ask questions, explore your workspace,
                                        understand your documents, or continue
                                        a previous conversation.
                                    </p>

                                </div>

                                {/* AI Input */}

                                <div className="mt-8 rounded-2xl border border-gray-800 bg-gray-900 shadow-2xl">

                                    <textarea
                                        rows={3}
                                        value={aiMessage}
                                        onChange={(event) =>
                                            setAiMessage(event.target.value)
                                        }
                                        onKeyDown={(event) => {
                                            if (
                                                event.key === "Enter" &&
                                                !event.shiftKey
                                            ) {
                                                event.preventDefault();
                                                handleOverviewSend();
                                            }
                                        }}
                                        placeholder="Ask anything about this workspace..."
                                        className="w-full resize-none bg-transparent px-5 pt-5 text-sm text-white outline-none placeholder:text-gray-600"
                                    />

                                    <div className="flex items-center justify-between px-4 pb-4">

                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/workspaces/${workspaceId}/documents`
                                                )
                                            }
                                            className="rounded-lg px-3 py-2 text-xs text-gray-500 transition hover:bg-gray-800 hover:text-gray-300"
                                        >
                                            📎 Browse documents
                                        </button>

                                        <button
                                            onClick={handleOverviewSend}
                                            disabled={!aiMessage.trim()}
                                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            ➤
                                        </button>

                                    </div>

                                </div>

                                {/* Recent AI Chats */}

                                <div className="mt-10">

                                    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                                        <div>
                                            <h3 className="text-sm font-semibold">
                                                Recent conversations
                                            </h3>

                                            <p className="mt-1 text-xs text-gray-600">
                                                Your AI conversations in this workspace
                                            </p>
                                        </div>

                                        <button
                                            onClick={handleNewChat}
                                            className="self-start rounded-lg border border-gray-800 px-3 py-2 text-xs text-gray-400 transition hover:bg-gray-900 hover:text-white"
                                        >
                                            + New conversation
                                        </button>

                                    </div>

                                    {chats.length === 0 ? (
                                        <div className="rounded-2xl border border-dashed border-gray-800 bg-gray-900/30 px-6 py-10 text-center">
                                            <div className="text-2xl">💬</div>

                                            <p className="mt-3 text-sm text-gray-500">
                                                No AI conversations yet
                                            </p>

                                            <p className="mt-1 text-xs text-gray-700">
                                                Start a conversation above.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="grid gap-3 sm:grid-cols-2">

                                            {chats.slice(0, 6).map((chat) => (
                                                <button
                                                    key={chat._id || chat.id}
                                                    onClick={() =>
                                                        openChat(chat._id || chat.id)
                                                    }
                                                    className="rounded-2xl border border-gray-800 bg-gray-900 p-5 text-left transition hover:border-gray-700 hover:bg-gray-900/80"
                                                >
                                                    <div className="flex items-start justify-between gap-4">

                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-gray-200">
                                                                {chat.title || "New conversation"}
                                                            </p>

                                                            <p className="mt-2 text-xs text-gray-600">
                                                                {chat.messages?.length || 0} messages
                                                            </p>
                                                        </div>

                                                        <span className="text-gray-700">→</span>

                                                    </div>
                                                </button>
                                            ))}

                                        </div>
                                    )}

                                </div>

                                {/* Quick Actions */}

                                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">

                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/workspaces/${workspaceId}/documents`
                                            )
                                        }
                                        className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-left transition hover:border-gray-700"
                                    >
                                        <div>📄</div>
                                        <p className="mt-2 text-xs font-medium">
                                            Analyze documents
                                        </p>
                                    </button>

                                    <button
                                        onClick={() => navigate("/tasks")}
                                        className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-left transition hover:border-gray-700"
                                    >
                                        <div>📋</div>
                                        <p className="mt-2 text-xs font-medium">
                                            Review tasks
                                        </p>
                                    </button>

                                    <button
                                        onClick={() => navigate("/activity")}
                                        className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-left transition hover:border-gray-700"
                                    >
                                        <div>📊</div>
                                        <p className="mt-2 text-xs font-medium">
                                            Summarize activity
                                        </p>
                                    </button>

                                    <button
                                        onClick={handleMemberChat}
                                        className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-left transition hover:border-gray-700"
                                    >
                                        <div>👥</div>
                                        <p className="mt-2 text-xs font-medium">
                                            Team discussion
                                        </p>
                                    </button>

                                </div>

                            </>
                        )}

                    </div>

                </section>

            </main>

            {/* ================= INVITE MEMBER MODAL ================= */}

            {inviteOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={() =>
                        !inviteLoading && setInviteOpen(false)
                    }
                >

                    <div
                        className="w-full max-w-md rounded-2xl border border-gray-800 bg-[#111114] p-5 shadow-2xl sm:p-6"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <div className="flex items-start justify-between gap-4">

                            <div>
                                <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
                                    Team collaboration
                                </p>

                                <h2 className="mt-2 text-xl font-semibold">
                                    Invite a member
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Invite someone to collaborate in {workspace.title}.
                                </p>
                            </div>

                            <button
                                onClick={() => setInviteOpen(false)}
                                disabled={inviteLoading}
                                className="rounded-lg px-2 py-1 text-gray-500 hover:bg-gray-800 hover:text-white"
                            >
                                ✕
                            </button>

                        </div>

                        <form
                            onSubmit={handleInviteMember}
                            className="mt-6 space-y-4"
                        >

                            <div>
                                <label className="mb-2 block text-xs font-medium text-gray-400">
                                    Email address
                                </label>

                                <input
                                    type="email"
                                    required
                                    value={inviteEmail}
                                    onChange={(event) =>
                                        setInviteEmail(event.target.value)
                                    }
                                    placeholder="teammate@example.com"
                                    className="w-full rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500"
                                />
                            </div>

                            {inviteError && (
                                <p className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-400">
                                    {inviteError}
                                </p>
                            )}

                            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={() => setInviteOpen(false)}
                                    disabled={inviteLoading}
                                    className="rounded-xl border border-gray-800 px-4 py-2.5 text-sm text-gray-400 hover:bg-gray-900"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={inviteLoading}
                                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {inviteLoading
                                        ? "Sending..."
                                        : "Send invitation"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
};

export default WorkspaceDetails;
