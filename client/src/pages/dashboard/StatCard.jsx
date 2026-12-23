const StatCard = ({
    title,
    value,
    description,
    icon = "📊",
}) => {
    return (
        <div className="group rounded-2xl border border-gray-800 bg-gray-900 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-gray-700 hover:bg-gray-900/90">

            <div className="flex items-start justify-between">

                <div>
                    <p className="text-sm font-medium text-gray-400">
                        {title}
                    </p>

                    <h3 className="mt-3 text-3xl font-bold tracking-tight text-white">
                        {value}
                    </h3>

                    {description && (
                        <p className="mt-1.5 text-xs text-gray-500">
                            {description}
                        </p>
                    )}
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-lg transition group-hover:bg-indigo-500/15">
                    {icon}
                </div>

            </div>

        </div>
    );
};

export default StatCard;