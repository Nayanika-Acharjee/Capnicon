const activityIcons = {
    TASK_CREATED: "＋",
    TASK_UPDATED: "✓",
    TASK_COMPLETED: "✓",
    TASK_DELETED: "×",
    PROJECT_CREATED: "◆",
    PROJECT_UPDATED: "✦",
    MEMBER_ADDED: "→",
};

const formatTime = (date) => {
    if (!date) return "";

    const activityDate = new Date(date);

    if (Number.isNaN(activityDate.getTime())) {
        return "";
    }

    return activityDate.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

const RecentActivity = ({ activities = [] }) => {
    return (
        <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">

            <div className="flex items-center justify-between border-b border-gray-800 px-6 py-5">

                <div>
                    <h2 className="text-lg font-semibold text-white">
                        Recent Activity
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Latest activity in your workspace
                    </p>
                </div>

                <span className="rounded-lg bg-gray-800 px-2.5 py-1 text-xs font-medium text-gray-400">
                    {activities.length}
                </span>

            </div>

            {activities.length === 0 ? (

                <div className="px-6 py-12 text-center">

                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gray-800 text-xl">
                        ◷
                    </div>

                    <p className="mt-3 text-sm font-medium text-gray-300">
                        No recent activity
                    </p>

                    <p className="mt-1 text-xs text-gray-600">
                        Workspace activity will appear here.
                    </p>

                </div>

            ) : (

                <div className="divide-y divide-gray-800">

                    {activities.map((activity) => {

                        const userName =
                            activity.user?.name || "Unknown user";

                        const initial =
                            userName.charAt(0).toUpperCase();

                        const icon =
                            activityIcons[activity.action] || "•";

                        return (
                            <div
                                key={activity._id}
                                className="flex gap-4 px-6 py-4 transition hover:bg-gray-800/40"
                            >

                                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-sm font-semibold text-indigo-400">
                                    {activity.user?.avatar ? (
                                        <img
                                            src={activity.user.avatar}
                                            alt={userName}
                                            className="h-9 w-9 rounded-full object-cover"
                                        />
                                    ) : (
                                        initial
                                    )}

                                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-gray-900 bg-indigo-500 text-[9px] text-white">
                                        {icon}
                                    </span>
                                </div>

                                <div className="min-w-0 flex-1">

                                    <p className="text-sm leading-6 text-gray-400">

                                        <span className="font-medium text-white">
                                            {userName}
                                        </span>{" "}

                                        {activity.message}

                                    </p>

                                    <p className="mt-1 text-xs text-gray-600">
                                        {formatTime(activity.createdAt)}
                                    </p>

                                </div>

                            </div>
                        );
                    })}

                </div>

            )}

        </div>
    );
};

export default RecentActivity;