
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import workspaceService from "../../services/workspace.service";

const InvitationAccept = () => {
    const { invitationId } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleAccept = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await workspaceService.acceptInvitation(invitationId);

            const invitation = response?.data;

            const workspaceId =
                invitation?.workspace?._id ||
                invitation?.workspace;

            if (!workspaceId) {
                throw new Error(
                    "Invitation accepted, but the workspace could not be identified."
                );
            }

            navigate(
                `/workspaces/${workspaceId}`,
                { replace: true }
            );
        } catch (acceptError) {
            setError(
                acceptError.response?.data?.message ||
                acceptError.message ||
                "Could not accept this invitation."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-[70vh] items-center justify-center bg-gray-950 px-4 text-white">

            <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-900 p-7 text-center shadow-2xl">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-2xl">
                    👥
                </div>

                <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-indigo-400">
                    Capnicon workspace
                </p>

                <h1 className="mt-2 text-2xl font-bold">
                    You're invited!
                </h1>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                    Accept this invitation to join the workspace
                    and collaborate with your team. Make sure
                    you're signed in using the email address
                    that received the invitation.
                </p>

                {error && (
                    <p className="mt-5 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-left text-sm text-red-400">
                        {error}
                    </p>
                )}

                <button
                    onClick={handleAccept}
                    disabled={loading}
                    className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading
                        ? "Joining workspace..."
                        : "Accept invitation"}
                </button>

                <button
                    onClick={() => navigate("/workspaces")}
                    className="mt-3 w-full rounded-xl px-5 py-2.5 text-sm text-gray-500 transition hover:bg-gray-800 hover:text-white"
                >
                    Back to workspaces
                </button>

            </div>

        </div>
    );
};

export default InvitationAccept;
