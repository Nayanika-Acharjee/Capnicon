import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const AppLayout = () => {
    return (
        <div className="flex min-h-screen bg-gray-950">

            <Sidebar />

            <div className="flex min-w-0 flex-1 flex-col">

                <Topbar />

                <main className="min-w-0 flex-1 overflow-auto">
                    <Outlet />
                </main>

            </div>

        </div>
    );
};

export default AppLayout;