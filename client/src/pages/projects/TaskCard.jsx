
const TaskCard = ({
    task,
    onEdit,
    onArchive,
    onDelete,
}) => {
    const priorityColors = {
        low: "text-emerald-400 bg-emerald-500/10",
        medium: "text-blue-400 bg-blue-500/10",
        high: "text-orange-400 bg-orange-500/10",
        urgent: "text-red-400 bg-red-500/10",
    };

    return (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 transition hover:border-gray-700">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="break-words font-semibold text-white">
                        {task.title}
                    </h3>

                    {task.description && (
                        <p className="mt-1 line-clamp-3 text-sm text-gray-400">
                            {task.description}
                        </p>
                    )}
                </div>

                <span
                    className={`shrink-0 rounded-md px-2 py-1 text-xs capitalize ${
                        priorityColors[task.priority] ||
                        "bg-gray-800 text-gray-300"
                    }`}
                >
                    {task.priority || "medium"}
                </span>
            </div>

            {task.dueDate && (
                <p className="mt-3 text-xs text-gray-500">
                    Due:{" "}
                    {new Date(task.dueDate).toLocaleDateString()}
                </p>
            )}

            {task.assignees?.length > 0 && (
                <div className="mt-3">
                    <p className="text-xs text-gray-500">
                        Assigned to
                    </p>

                    <div className="mt-1 flex flex-wrap gap-2">
                        {task.assignees.map((user) => (
                            <span
                                key={user._id}
                                className="rounded-full bg-gray-800 px-2 py-1 text-xs text-gray-300"
                            >
                                {user.name}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => onEdit?.(task)}
                    className="rounded-md border border-gray-700 px-3 py-1.5 text-sm text-gray-300 transition hover:bg-gray-800 hover:text-white"
                >
                    Edit
                </button>

                <button
                    type="button"
                    onClick={() => onArchive?.(task._id)}
                    className="rounded-md border border-gray-700 px-3 py-1.5 text-sm text-gray-300 transition hover:bg-gray-800 hover:text-white"
                >
                    Archive
                </button>

                <button
                    type="button"
                    onClick={() => onDelete?.(task._id)}
                    className="rounded-md border border-red-900/60 px-3 py-1.5 text-sm text-red-400 transition hover:bg-red-950"
                >
                    Delete
                </button>
            </div>
        </div>
    );
};

export default TaskCard;