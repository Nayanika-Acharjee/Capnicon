
import TaskCard from "./TaskCard";

const ListColumn = ({
    list,
    tasks,
    onEditTask,
    onArchiveTask,
    onDeleteTask,
}) => {
    const listTasks = tasks.filter(
        (task) =>
            task.list === list._id ||
            task.list?._id === list._id
    );

    return (
        <div className="min-w-[280px] rounded-xl border border-gray-800 bg-gray-950/60 p-4">
            <div className="flex items-center justify-between">
                <h2 className="font-bold text-white">
                    {list.title || list.name}
                </h2>

                <span className="rounded-full bg-gray-800 px-2 py-1 text-xs text-gray-400">
                    {listTasks.length}
                </span>
            </div>

            <div className="mt-4 space-y-3">
                {listTasks.length === 0 ? (
                    <p className="py-4 text-center text-sm text-gray-500">
                        No tasks yet
                    </p>
                ) : (
                    listTasks.map((task) => (
                        <TaskCard
                            key={task._id}
                            task={task}
                            onEdit={onEditTask}
                            onArchive={onArchiveTask}
                            onDelete={onDeleteTask}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default ListColumn;