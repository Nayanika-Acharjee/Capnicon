
  import {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import projectService from "../../services/project.service";
import listService from "../../services/list.service";
import taskService from "../../services/task.service";

import ListColumn from "./ListColumn";

const ProjectDetails = () => {

    const { projectId } = useParams();

    const [project, setProject] =
        useState(null);

    const [lists, setLists] =
        useState([]);

    const [tasks, setTasks] =
        useState([]);

    const [loading, setLoading] =
        useState(true);
    const [editingTask, setEditingTask] = useState(null);

    const [showEditTask, setShowEditTask] = useState(false);

   const [showCreateTask, setShowCreateTask] = useState(false);

   const [taskForm, setTaskForm] = useState({
    listId: "",
    title: "",
    description: "",
    priority: "medium",
    dueDate: "",
    startDate: "",
});
    const [error, setError] =
        useState("");

    const loadProject = async () => {

        try {

            setLoading(true);
            setError("");

            const [
                projectResponse,
                listsResponse,
                tasksResponse,
            ] = await Promise.all([
                projectService.getProjectById(
                    projectId
                ),
                listService.getProjectLists(
                    projectId
                ),
                taskService.getProjectTasks(
                    projectId
                ),
            ]);

            setProject(
                projectResponse?.data || null
            );

            setLists(
                listsResponse?.data || []
            );

            setTasks(
                tasksResponse?.data || []
            );

        } catch (error) {

            console.error(
                "PROJECT DETAILS ERROR:",
                error
            );

            setError(
                error.response?.data?.message ||
                error.message ||
                "Failed to load project"
            );

        } finally {

            setLoading(false);

        }
    };
    const handleTaskChange = (e) => {
    setTaskForm({
        ...taskForm,
        [e.target.name]: e.target.value,
    });
};
const handleCreateTask = async (e) => {
    e.preventDefault();

    try {
        if (!taskForm.listId) {
            alert("Please select a list");
            return;
        }

        const response = await taskService.createTask({
            projectId,
            listId: taskForm.listId,
            title: taskForm.title,
            description: taskForm.description,
            priority: taskForm.priority,
            dueDate: taskForm.dueDate || undefined,
            startDate: taskForm.startDate || undefined,
            assignees: [],
        });

        setTasks((previous) => [
            ...previous,
            response.data,
        ]);

        setTaskForm({
            listId: "",
            title: "",
            description: "",
            priority: "medium",
            dueDate: "",
            startDate: "",
        });

        setShowCreateTask(false);

    } catch (error) {
        console.error(
            "CREATE TASK ERROR:",
            error
        );

        alert(
            error.response?.data?.message ||
            "Failed to create task"
        );
    }
};

    useEffect(() => {

        if (projectId) {
            loadProject();
        }

    }, [projectId]);


    const handleEditTask = async (e) => {
    e.preventDefault();

    try {
        const response = await taskService.updateTask(
            editingTask._id,
            {
                title: taskForm.title,
                description: taskForm.description,
                priority: taskForm.priority,
                dueDate: taskForm.dueDate || undefined,
                startDate: taskForm.startDate || undefined,
            }
        );

        setTasks((previous) =>
            previous.map((task) =>
                task._id === editingTask._id
                    ? response.data
                    : task
            )
        );

        setEditingTask(null);
        setShowEditTask(false);

    } catch (error) {
        console.error(
            "UPDATE TASK ERROR:",
            error
        );

        setError(
            error.response?.data?.message ||
            "Failed to update task"
        );
    }
};
    const handleArchiveTask = async (
        taskId
    ) => {

        try {

            await taskService.archiveTask(
                taskId
            );

            setTasks((previous) =>
                previous.filter(
                    (task) =>
                        task._id !== taskId
                )
            );

        } catch (error) {

            console.error(
                "ARCHIVE TASK ERROR:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Failed to archive task"
            );

        }
    };

    const handleDeleteTask = async (
        taskId
    ) => {

        try {

            await taskService.deleteTask(
                taskId
            );

            setTasks((previous) =>
                previous.filter(
                    (task) =>
                        task._id !== taskId
                )
            );

        } catch (error) {

            console.error(
                "DELETE TASK ERROR:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Failed to delete task"
            );

        }
    };

    if (loading) {

        return (
            <div className="p-8">
                Loading project...
            </div>
        );

    }

    if (error) {

        return (
            <div className="p-8">

                <p className="text-red-500">
                    {error}
                </p>

                <Link
                    to="/projects"
                    className="mt-4 inline-block"
                >
                    ← Back to Projects
                </Link>

            </div>
        );

    }

    if (!project) {

        return (
            <div className="p-8">
                Project not found.
            </div>
        );

    }

    return (
        <div className="p-6">

            {/* Header */}

            <div>

                <Link
                    to="/projects"
                    className="text-sm text-gray-500"
                >
                    ← Projects
                </Link>

                <div className="mt-4 flex items-center gap-3">

                    <span className="text-3xl">
                        {project.icon || "📁"}
                    </span>

                    <div>

                        <h1 className="text-3xl font-bold">
                            {project.title}
                        </h1>

                        <p className="text-gray-500">
                            {project.description ||
                                "No description"}
                        </p>

                    </div>

                </div>

            </div>

            {/* Lists */}

            <div className="mt-8">

                <div className="flex items-center justify-between">

                    <div className="flex items-center justify-between">

                      <h2 className="text-xl font-bold">
                        Tasks
                      </h2>

                     <button
                        onClick={() => setShowCreateTask(true)}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
                          >
                            + New Task
                          </button>
                         
                          </div>

                    <span className="text-sm text-gray-500">
                        {tasks.length} tasks
                    </span>

                </div>

                {lists.length === 0 ? (

                    <div className="mt-5 border border-dashed p-8 text-center">

                        <p className="text-gray-500">
                            No lists found.
                        </p>

                    </div>

                ) : (

                    <div className="mt-5 flex gap-5 overflow-x-auto pb-5">

                        {lists.map((list) => (

                            <ListColumn
                                key={list._id}
                                list={list}
                                tasks={tasks}
                                onArchiveTask={
                                    handleArchiveTask
                                }
                                onDeleteTask={
                                    handleDeleteTask
                                }
                                onEditTask={(task) => {
                                    setEditingTask(task);

                                    setTaskForm({
                                        listId: task.list?._id || task.list || list._id,
                                        title: task.title || "",
                                        description: task.description || "",
                                        priority: task.priority || "medium",
                                        dueDate: task.dueDate
                                            ? task.dueDate.slice(0, 10)
                                            : "",
                                        startDate: task.startDate
                                            ? task.startDate.slice(0, 10)
                                            : "",
                                    });

                                    setShowEditTask(true);
                                }}
                            />

                        ))}

                    </div>

                )}

            </div>
            {showCreateTask && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">

        <div className="w-full max-w-md rounded-xl bg-gray-900 p-6">

            <div className="flex items-center justify-between">

                <h2 className="text-xl font-bold text-white">
                    Create Task
                </h2>

                <button
                    onClick={() =>
                        setShowCreateTask(false)
                    }
                    className="text-xl text-gray-400"
                >
                    ×
                </button>

            </div>

            <form
                onSubmit={handleCreateTask}
                className="mt-5 space-y-4"
            >

                {/* List */}

                <div>

                    <label className="text-sm text-gray-300">
                        List
                    </label>

                    <select
                        name="listId"
                        value={taskForm.listId}
                        onChange={handleTaskChange}
                        required
                        className="mt-2 w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
                    >

                        <option value="">
                            Select list
                        </option>

                        {lists.map((list) => (
                            <option
                                key={list._id}
                                value={list._id}
                            >
                                {list.title || list.name}
                            </option>
                        ))}

                    </select>

                </div>

                {/* Title */}

                <div>

                    <label className="text-sm text-gray-300">
                        Task title
                    </label>

                    <input
                        name="title"
                        value={taskForm.title}
                        onChange={handleTaskChange}
                        required
                        placeholder="Task title"
                        className="mt-2 w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
                    />

                </div>

                {/* Description */}

                <div>

                    <label className="text-sm text-gray-300">
                        Description
                    </label>

                    <textarea
                        name="description"
                        value={taskForm.description}
                        onChange={handleTaskChange}
                        rows={3}
                        placeholder="Task description"
                        className="mt-2 w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
                    />

                </div>

                {/* Priority */}

                <div>

                    <label className="text-sm text-gray-300">
                        Priority
                    </label>

                    <select
                        name="priority"
                        value={taskForm.priority}
                        onChange={handleTaskChange}
                        className="mt-2 w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
                    >
                        <option value="low">
                            Low
                        </option>

                        <option value="medium">
                            Medium
                        </option>

                        <option value="high">
                            High
                        </option>

                        <option value="urgent">
                            Urgent
                        </option>
                    </select>

                </div>

                <div className="flex gap-3 pt-3">

                    <button
                        type="button"
                        onClick={() =>
                            setShowCreateTask(false)
                        }
                        className="flex-1 rounded-lg border border-gray-700 px-4 py-2 text-gray-300"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-white"
                    >
                        Create Task
                    </button>

                </div>

            </form>

        </div>

    </div>
)}
        {showEditTask && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
                <div className="w-full max-w-md rounded-xl bg-gray-900 p-6 shadow-2xl">

                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white">
                            Edit Task
                        </h2>

                        <button
                            type="button"
                            onClick={() => {
                                setShowEditTask(false);
                                setEditingTask(null);
                            }}
                            className="text-xl text-gray-400 hover:text-white"
                        >
                            ×
                        </button>
                    </div>

                    <form onSubmit={handleEditTask} className="mt-5 space-y-4">
                        <div>
                            <label className="text-sm text-gray-300">
                                Task title
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={taskForm.title}
                                onChange={handleTaskChange}
                                required
                                className="mt-2 w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="text-sm text-gray-300">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={taskForm.description}
                                onChange={handleTaskChange}
                                rows={3}
                                className="mt-2 w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="text-sm text-gray-300">
                                Priority
                            </label>
                            <select
                                name="priority"
                                value={taskForm.priority}
                                onChange={handleTaskChange}
                                className="mt-2 w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </div>

                        <div className="flex gap-3 pt-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowEditTask(false);
                                    setEditingTask(null);
                                }}
                                className="flex-1 rounded-lg border border-gray-700 px-4 py-2 text-gray-300 hover:bg-gray-800"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        </div>
    );
};

export default ProjectDetails;