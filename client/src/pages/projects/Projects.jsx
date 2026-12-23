import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import projectService from "../../services/project.service";

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        icon: "📁",
        color: "#4F46E5",
    });

    const navigate = useNavigate();

    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await projectService.getProjects();

            setProjects(response?.data || []);
        } catch (error) {
            console.error("FETCH PROJECTS ERROR:", error);

            setError(
                error.response?.data?.message ||
                    "Failed to fetch projects"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const closeCreateModal = () => {
        if (creating) return;

        setShowCreate(false);

        setFormData({
            title: "",
            description: "",
            icon: "📁",
            color: "#4F46E5",
        });
    };

    const handleCreate = async (e) => {
        e.preventDefault();

        try {
            setCreating(true);
            setError("");

            const response =
                await projectService.createProject(
                    formData
                );

            setProjects((prev) => [
                response.data,
                ...prev,
            ]);

            closeCreateModal();
        } catch (error) {
            console.error(
                "CREATE PROJECT ERROR:",
                error
            );

            setError(
                error.response?.data?.message ||
                    "Failed to create project"
            );
        } finally {
            setCreating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-full bg-gray-950 p-6 md:p-8">
                <div className="mx-auto max-w-7xl">

                    <div className="animate-pulse">
                        <div className="h-8 w-40 rounded-lg bg-gray-800" />
                        <div className="mt-3 h-4 w-72 rounded bg-gray-800" />

                        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {[1, 2, 3, 4, 5, 6].map(
                                (item) => (
                                    <div
                                        key={item}
                                        className="h-52 rounded-2xl border border-gray-800 bg-gray-900"
                                    />
                                )
                            )}
                        </div>
                    </div>

                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full bg-gray-950 p-6 md:p-8">

            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                    <div>
                        <div className="flex items-center gap-3">

                            <h1 className="text-3xl font-bold tracking-tight text-white">
                                Projects
                            </h1>

                            <span className="rounded-full border border-gray-800 bg-gray-900 px-2.5 py-1 text-xs font-medium text-gray-400">
                                {projects.length}
                            </span>

                        </div>

                        <p className="mt-2 text-sm text-gray-500">
                            Organize your work and keep your
                            projects moving forward.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowCreate(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/10 transition hover:bg-indigo-500 active:scale-[0.98]"
                    >
                        <span className="text-lg leading-none">
                            +
                        </span>
                        New Project
                    </button>

                </div>

                {/* Error */}
                {error && (
                    <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">

                        <p className="text-sm text-red-400">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={fetchProjects}
                            className="text-sm font-medium text-red-300 hover:text-white"
                        >
                            Retry
                        </button>

                    </div>
                )}

                {/* Empty State */}
                {projects.length === 0 ? (

                    <div className="mt-10 overflow-hidden rounded-3xl border border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950">

                        <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-20 text-center">

                            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-gray-800 bg-gray-900 text-4xl shadow-xl">
                                📁
                            </div>

                            <h2 className="mt-6 text-xl font-semibold text-white">
                                Your workspace is empty
                            </h2>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                                Create your first project and
                                start organizing tasks,
                                lists, and activity in one place.
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowCreate(true)
                                }
                                className="mt-7 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                            >
                                Create your first project
                            </button>

                        </div>

                    </div>

                ) : (

                    <div className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                        {projects.map((project) => {

                            const color =
                                project.color ||
                                "#4F46E5";

                            return (
                                <button
                                    type="button"
                                    key={project._id}
                                    onClick={() =>
                                        navigate(
                                            `/projects/${project._id}`
                                        )
                                    }
                                    className="group relative overflow-hidden rounded-2xl border border-gray-800 bg-gray-900 p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-gray-700 hover:bg-gray-900/90 hover:shadow-2xl hover:shadow-black/20"
                                >

                                    {/* Accent */}
                                    <div
                                        className="absolute inset-x-0 top-0 h-0.5 opacity-70"
                                        style={{
                                            backgroundColor:
                                                color,
                                        }}
                                    />

                                    {/* Top */}
                                    <div className="flex items-start justify-between">

                                        <div
                                            className="flex h-12 w-12 items-center justify-center rounded-xl border text-2xl"
                                            style={{
                                                backgroundColor:
                                                    `${color}15`,
                                                borderColor:
                                                    `${color}30`,
                                            }}
                                        >
                                            {project.icon ||
                                                "📁"}
                                        </div>

                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 transition group-hover:bg-gray-800 group-hover:text-white">
                                            →
                                        </span>

                                    </div>

                                    {/* Content */}
                                    <div className="mt-5">

                                        <h2 className="truncate text-lg font-semibold text-white">
                                            {project.title}
                                        </h2>

                                        <p className="mt-2 line-clamp-2 min-h-[40px] text-sm leading-5 text-gray-500">
                                            {project.description ||
                                                "No description added yet."}
                                        </p>

                                    </div>

                                    {/* Footer */}
                                    <div className="mt-6 flex items-center justify-between border-t border-gray-800 pt-4">

                                        <div className="flex items-center gap-2 text-xs text-gray-500">

                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                                            Active

                                        </div>

                                        <span className="text-xs text-gray-600">
                                            {project.createdAt
                                                ? new Date(
                                                      project.createdAt
                                                  ).toLocaleDateString(
                                                      undefined,
                                                      {
                                                          month: "short",
                                                          day: "numeric",
                                                          year: "numeric",
                                                      }
                                                  )
                                                : ""}
                                        </span>

                                    </div>

                                </button>
                            );
                        })}

                    </div>

                )}

            </div>

            {/* Create Project Modal */}
            {showCreate && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if (
                            e.target === e.currentTarget &&
                            !creating
                        ) {
                            closeCreateModal();
                        }
                    }}
                >

                    <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-800 bg-gray-900 shadow-2xl">

                        {/* Modal Header */}
                        <div className="flex items-start justify-between border-b border-gray-800 px-6 py-5">

                            <div>
                                <h2 className="text-xl font-semibold text-white">
                                    Create a project
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Give your project a name and
                                    make it yours.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeCreateModal}
                                disabled={creating}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-gray-500 transition hover:bg-gray-800 hover:text-white disabled:cursor-not-allowed"
                            >
                                ×
                            </button>

                        </div>

                        {/* Form */}
                        <form
                            onSubmit={handleCreate}
                            className="space-y-5 px-6 py-6"
                        >

                            {/* Name */}
                            <div>
                                <label className="text-sm font-medium text-gray-300">
                                    Project name
                                </label>

                                <input
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    autoFocus
                                    placeholder="e.g. Capnicon Website"
                                    className="mt-2 w-full rounded-xl border border-gray-700 bg-gray-800/80 px-4 py-3 text-sm text-white placeholder:text-gray-600 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-sm font-medium text-gray-300">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={
                                        formData.description
                                    }
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="What are you building?"
                                    className="mt-2 w-full resize-none rounded-xl border border-gray-700 bg-gray-800/80 px-4 py-3 text-sm text-white placeholder:text-gray-600 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                                />
                            </div>

                            {/* Icon + Color */}
                            <div className="grid grid-cols-2 gap-4">

                                <div>
                                    <label className="text-sm font-medium text-gray-300">
                                        Icon
                                    </label>

                                    <div className="relative mt-2">

                                        <input
                                            name="icon"
                                            value={formData.icon}
                                            onChange={handleChange}
                                            maxLength={4}
                                            className="w-full rounded-xl border border-gray-700 bg-gray-800/80 px-4 py-3 text-lg text-white outline-none transition focus:border-indigo-500"
                                        />

                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-gray-300">
                                        Accent color
                                    </label>

                                    <div className="mt-2 flex h-[50px] items-center gap-3 rounded-xl border border-gray-700 bg-gray-800/80 px-3">

                                        <input
                                            type="color"
                                            name="color"
                                            value={
                                                formData.color
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                                        />

                                        <span className="text-sm text-gray-400">
                                            {formData.color}
                                        </span>

                                    </div>
                                </div>

                            </div>

                            {/* Preview */}
                            <div className="rounded-xl border border-gray-800 bg-gray-950/70 p-4">

                                <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-600">
                                    Preview
                                </p>

                                <div className="flex items-center gap-3">

                                    <div
                                        className="flex h-11 w-11 items-center justify-center rounded-xl text-xl"
                                        style={{
                                            backgroundColor:
                                                `${formData.color}20`,
                                        }}
                                    >
                                        {formData.icon ||
                                            "📁"}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-white">
                                            {formData.title ||
                                                "Your project name"}
                                        </p>

                                        <p className="truncate text-xs text-gray-500">
                                            {formData.description ||
                                                "Your project description"}
                                        </p>
                                    </div>

                                </div>

                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-1">

                                <button
                                    type="button"
                                    onClick={closeCreateModal}
                                    disabled={creating}
                                    className="flex-1 rounded-xl border border-gray-700 px-4 py-3 text-sm font-semibold text-gray-300 transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        creating ||
                                        !formData.title.trim()
                                    }
                                    className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/10 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {creating
                                        ? "Creating..."
                                        : "Create Project"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
};

export default Projects;