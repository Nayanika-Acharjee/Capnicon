const priorityStyles = {
    urgent: "border-red-500/20 bg-red-500/10 text-red-400",
    high: "border-orange-500/20 bg-orange-500/10 text-orange-400",
    medium: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    low: "border-green-500/20 bg-green-500/10 text-green-400",
};

const statusStyles = {
    todo: "border-gray-700 bg-gray-800 text-gray-300",
    inProgress: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    completed: "border-green-500/20 bg-green-500/10 text-green-400",
};

const formatStatus = (status = "") => {
    return status
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (char) => char.toUpperCase());
};

const RecentTasks = ({ tasks = [] }) => {
    return (
        <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">

            <div className="flex items-center justify-between border-b border-gray-800 px-6 py-5">

                <div>
                    <h2 className="text-lg font-semibold text-white">
                        Recent Tasks
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Latest tasks in your workspace
                    </p>
                </div>

                <span className="rounded-lg bg-gray-800 px-2.5 py-1 text-xs font-medium text-gray-400">
                    {tasks.length}
                </span>

            </div>

            {tasks.length === 0 ? (

                <div className="px-6 py-12 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gray-800 text-xl">
                        ✓
                    </div>

                    <p className="mt-3 text-sm font-medium text-gray-300">
                        No recent tasks
                    </p>

                    <p className="mt-1 text-xs text-gray-600">
                        New tasks will appear here.
                    </p>
                </div>

            ) : (

                <div className="divide-y divide-gray-800">

                    {tasks.map((task) => (

                        <div
                            key={task._id}
                            className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-gray-800/40"
                        >

                            <div className="min-w-0">

                                <div className="flex items-center gap-2">
                                    <span
                                        className={`h-2 w-2 shrink-0 rounded-full ${
                                            task.status === "completed"
                                                ? "bg-green-400"
                                                : task.status === "inProgress"
                                                    ? "bg-blue-400"
                                                    : "bg-gray-500"
                                        }`}
                                    />

                                    <h3 className="truncate font-medium text-white">
                                        {task.title}
                                    </h3>
                                </div>

                                {task.description && (
                                    <p className="mt-1.5 truncate pl-4 text-sm text-gray-500">
                                        {task.description}
                                    </p>
                                )}

                            </div>

                            <div className="flex shrink-0 items-center gap-2">

                                <span
                                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                                        priorityStyles[task.priority] ||
                                        "border-gray-700 bg-gray-800 text-gray-300"
                                    }`}
                                >
                                    {task.priority || "medium"}
                                </span>

                                <span
                                    className={`hidden rounded-full border px-2.5 py-1 text-xs font-medium sm:inline-flex ${
                                        statusStyles[task.status] ||
                                        "border-gray-700 bg-gray-800 text-gray-300"
                                    }`}
                                >
                                    {formatStatus(task.status)}
                                </span>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
};

export default RecentTasks;