import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import workspaceService from "../../services/workspace.service";

const initialForm = {
    title: "",
    description: "",
    icon: "📁",
    color: "#4F46E5",
    visibility: "private",
};

const icons = ["📁", "🚀", "💻", "🧠", "🎨", "📚", "⚡", "🌐"];

const colors = [
    "#4F46E5",
    "#2563EB",
    "#0891B2",
    "#059669",
    "#D97706",
    "#DC2626",
    "#9333EA",
    "#DB2777",
];

const Workspace = () => {
    const navigate = useNavigate();

    const [workspaces, setWorkspaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ ...initialForm });
    const [creating, setCreating] = useState(false);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        const loadWorkspaces = async () => {
            try {
                setLoading(true);
                setError("");

                const response =
                    await workspaceService.getMyWorkspaces();

                setWorkspaces(response?.data || []);
            } catch (error) {
                console.error(
                    "WORKSPACES ERROR:",
                    error.response?.data || error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load workspaces"
                );
            } finally {
                setLoading(false);
            }
        };

        loadWorkspaces();
    }, []);

    const openCreateModal = () => {
        setForm({ ...initialForm });
        setFormError("");
        setShowModal(true);
    };

    const closeCreateModal = () => {
        if (creating) return;

        setShowModal(false);
        setFormError("");
        setForm({ ...initialForm });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleCreateWorkspace = async (e) => {
        e.preventDefault();

        if (creating) return;

        if (!form.title.trim()) {
            setFormError("Workspace name is required.");
            return;
        }

        try {
            setCreating(true);
            setFormError("");

            const response =
                await workspaceService.createWorkspace({
                    ...form,
                    title: form.title.trim(),
                    description: form.description.trim(),
                });

            const newWorkspace = response?.data;

            if (!newWorkspace?._id) {
                throw new Error(
                    "Workspace created, but no workspace ID was returned."
                );
            }

            setWorkspaces((prev) => [
                newWorkspace,
                ...prev,
            ]);

            setShowModal(false);
            setForm({ ...initialForm });

            navigate(`/workspaces/${newWorkspace._id}`);
        } catch (error) {
            console.error(
                "CREATE WORKSPACE ERROR:",
                error.response?.data || error
            );

            setFormError(
                error.response?.data?.message ||
                error.message ||
                "Failed to create workspace."
            );
        } finally {
            setCreating(false);
        }
    };

    useEffect(() => {
        if (!showModal) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !creating) {
                setShowModal(false);
                setFormError("");
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [showModal, creating]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-950">
                <div className="text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-700 border-t-indigo-500" />

                    <p className="mt-4 text-sm text-gray-500">
                        Loading workspaces...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-950 px-6">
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

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <main className="mx-auto max-w-7xl px-6 py-8">

                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Workspaces
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Manage your workspaces and collaborate with your team.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
                    >
                        + New Workspace
                    </button>
                </div>

                {/* Empty state */}
                {workspaces.length === 0 ? (
                    <div className="rounded-2xl border border-gray-800 bg-gray-900 px-6 py-16 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-3xl">
                            🏢
                        </div>

                        <h2 className="mt-5 text-xl font-semibold">
                            No workspaces yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                            Create your first workspace and start
                            collaborating with your team.
                        </p>

                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-500"
                        >
                            Create Workspace
                        </button>
                    </div>
                ) : (
                    /* Workspace cards */
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {workspaces.map((workspace) => (
                            <div
                                key={workspace._id}
                                className="group rounded-2xl border border-gray-800 bg-gray-900 p-6 transition hover:-translate-y-1 hover:border-gray-700 hover:bg-gray-900/80"
                            >
                                <div className="flex items-start justify-between">
                                    <div
                                        className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
                                        style={{
                                            backgroundColor:
                                                workspace.color
                                                    ? `${workspace.color}20`
                                                    : "rgba(99,102,241,0.1)",
                                        }}
                                    >
                                        {workspace.icon || "📁"}
                                    </div>

                                    <span className="rounded-full bg-gray-800 px-3 py-1 text-xs text-gray-400">
                                        {workspace.visibility || "private"}
                                    </span>
                                </div>

                                <h2 className="mt-5 truncate text-xl font-semibold">
                                    {workspace.title}
                                </h2>

                                <p className="mt-2 min-h-10 text-sm text-gray-500">
                                    {workspace.description ||
                                        "No description provided."}
                                </p>

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate(
                                            `/workspaces/${workspace._id}`
                                        )
                                    }
                                    className="mt-6 w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm font-medium transition hover:bg-gray-700"
                                >
                                    Open Workspace →
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Create Workspace Modal */}
            {showModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
                    onClick={closeCreateModal}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-workspace-title"
                        className="my-auto w-full max-w-lg rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal header */}
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-2xl">
                                    {form.icon}
                                </div>

                                <h2
                                    id="create-workspace-title"
                                    className="text-2xl font-bold"
                                >
                                    Create Workspace
                                </h2>

                                <p className="mt-1 text-sm text-gray-400">
                                    Set up a new space for your projects
                                    and team.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeCreateModal}
                                disabled={creating}
                                aria-label="Close modal"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xl text-gray-400 transition hover:bg-gray-800 hover:text-white disabled:opacity-50"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreateWorkspace}
                            className="space-y-5"
                        >
                            {/* Workspace name */}
                            <div>
                                <label
                                    htmlFor="workspace-title"
                                    className="mb-2 block text-sm font-medium text-gray-200"
                                >
                                    Workspace name
                                    <span className="text-red-400"> *</span>
                                </label>

                                <input
                                    id="workspace-title"
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    placeholder="e.g. My AI Project"
                                    maxLength={100}
                                    autoFocus
                                    required
                                    disabled={creating}
                                    className="w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label
                                    htmlFor="workspace-description"
                                    className="mb-2 block text-sm font-medium text-gray-200"
                                >
                                    Description
                                </label>

                                <textarea
                                    id="workspace-description"
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="What is this workspace for?"
                                    maxLength={500}
                                    rows={3}
                                    disabled={creating}
                                    className="w-full resize-none rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500"
                                />

                                <p className="mt-1 text-right text-xs text-gray-500">
                                    {form.description.length}/500
                                </p>
                            </div>

                            {/* Icon selection */}
                            <div>
                                <p className="mb-2 text-sm font-medium text-gray-200">
                                    Workspace icon
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {icons.map((icon) => (
                                        <button
                                            key={icon}
                                            type="button"
                                            disabled={creating}
                                            aria-label={`Select ${icon} icon`}
                                            aria-pressed={form.icon === icon}
                                            onClick={() =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    icon,
                                                }))
                                            }
                                            className={`flex h-10 w-10 items-center justify-center rounded-lg border text-xl transition ${
                                                form.icon === icon
                                                    ? "border-indigo-500 bg-indigo-500/20"
                                                    : "border-gray-700 bg-gray-950 hover:border-gray-500"
                                            }`}
                                        >
                                            {icon}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Color selection */}
                            <div>
                                <p className="mb-2 text-sm font-medium text-gray-200">
                                    Accent color
                                </p>

                                <div className="flex flex-wrap gap-3">
                                    {colors.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            disabled={creating}
                                            aria-label={`Select color ${color}`}
                                            aria-pressed={form.color === color}
                                            onClick={() =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    color,
                                                }))
                                            }
                                            style={{
                                                backgroundColor: color,
                                            }}
                                            className={`h-7 w-7 rounded-full transition ${
                                                form.color === color
                                                    ? "ring-2 ring-white ring-offset-2 ring-offset-gray-900"
                                                    : "hover:scale-110"
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Visibility */}
                            <div>
                                <label
                                    htmlFor="workspace-visibility"
                                    className="mb-2 block text-sm font-medium text-gray-200"
                                >
                                    Visibility
                                </label>

                                <select
                                    id="workspace-visibility"
                                    name="visibility"
                                    value={form.visibility}
                                    onChange={handleChange}
                                    disabled={creating}
                                    className="w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                                >
                                    <option value="private">
                                        Private
                                    </option>

                                    <option value="shared">
                                        Shared
                                    </option>
                                </select>

                                <p className="mt-2 text-xs text-gray-500">
                                    You can invite members after creating
                                    the workspace.
                                </p>
                            </div>

                            {/* Form error */}
                            {formError && (
                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                                >
                                    {formError}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex justify-end gap-3 border-t border-gray-800 pt-5">
                                <button
                                    type="button"
                                    onClick={closeCreateModal}
                                    disabled={creating}
                                    className="rounded-xl border border-gray-700 bg-gray-800 px-5 py-3 text-sm font-medium transition hover:bg-gray-700 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {creating && (
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    )}

                                    {creating
                                        ? "Creating..."
                                        : "Create Workspace"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Workspace;