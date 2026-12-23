import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import groupChatService from "../../services/groupChat.service";


const MemberChat = () => {

    const { workspaceId } = useParams();

    const [group, setGroup] = useState(null);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");

    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const messagesEndRef = useRef(null);


    /*
    |--------------------------------------------------------------------------
    | Scroll to latest message
    |--------------------------------------------------------------------------
    */

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    };


    /*
    |--------------------------------------------------------------------------
    | Load group + messages
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        const loadChat = async () => {

            try {

                setLoading(true);
                setError("");

                const [
                    groupResponse,
                    messagesResponse,
                ] = await Promise.all([
                    groupChatService.getGroup(
                        workspaceId
                    ),
                    groupChatService.getMessages(
                        workspaceId
                    ),
                ]);

                setGroup(groupResponse.data);
                setMessages(messagesResponse.data);

            } catch (error) {

                console.error(
                    "GROUP CHAT LOAD ERROR:",
                    error.response?.data || error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load group chat"
                );

            } finally {

                setLoading(false);

            }
        };


        if (workspaceId) {
            loadChat();
        }

    }, [workspaceId]);


    /*
    |--------------------------------------------------------------------------
    | Scroll whenever messages change
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        if (!loading) {
            scrollToBottom();
        }

    }, [messages, loading]);


    /*
    |--------------------------------------------------------------------------
    | Send message
    |--------------------------------------------------------------------------
    */

    const handleSend = async () => {

        const trimmedMessage =
            message.trim();

        if (
            !trimmedMessage ||
            sending
        ) {
            return;
        }

        try {

            setSending(true);
            setError("");

            setMessage("");

            const response =
                await groupChatService.sendMessage(
                    workspaceId,
                    trimmedMessage
                );

            setMessages((previous) => [
                ...previous,
                response.data,
            ]);

        } catch (error) {

            console.error(
                "GROUP CHAT SEND ERROR:",
                error.response?.data || error
            );

            setMessage(trimmedMessage);

            setError(
                error.response?.data?.message ||
                "Failed to send message"
            );

        } finally {

            setSending(false);

        }
    };


    /*
    |--------------------------------------------------------------------------
    | Enter to send
    |--------------------------------------------------------------------------
    */

    const handleKeyDown = (event) => {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            handleSend();
        }
    };


    /*
    |--------------------------------------------------------------------------
    | Loading
    |--------------------------------------------------------------------------
    */

    if (loading) {

        return (
            <div className="flex flex-1 items-center justify-center bg-gray-950 text-gray-500">
                Loading group chat...
            </div>
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Error
    |--------------------------------------------------------------------------
    */

    if (!group) {

        return (
            <div className="flex flex-1 items-center justify-center bg-gray-950 text-red-400">
                {error || "Group chat not found."}
            </div>
        );
    }


    return (
        <div className="flex min-h-0 flex-1 flex-col bg-gray-950 text-white">

            {/* -------------------------------------------------------------- */}
            {/* Header */}
            {/* -------------------------------------------------------------- */}

            <header className="flex items-center justify-between border-b border-gray-800 px-6 py-4">

                <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-lg">
                        👥
                    </div>

                    <div>

                        <h1 className="text-sm font-semibold">
                            {group.name}
                        </h1>

                        <p className="mt-1 text-xs text-gray-500">
                            {group.members?.length || 0} members
                        </p>

                    </div>

                </div>

            </header>


            {/* -------------------------------------------------------------- */}
            {/* Messages */}
            {/* -------------------------------------------------------------- */}

            <div className="flex-1 overflow-y-auto px-6 py-6">

                <div className="mx-auto max-w-3xl space-y-4">

                    {messages.length === 0 ? (

                        <div className="flex min-h-[55vh] items-center justify-center text-center">

                            <div>

                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-2xl">
                                    👋
                                </div>

                                <h2 className="mt-5 text-xl font-semibold">
                                    Welcome to {group.name}
                                </h2>

                                <p className="mt-2 text-sm text-gray-500">
                                    Start a conversation with your workspace members.
                                </p>

                            </div>

                        </div>

                    ) : (

                        messages.map((item) => (

                            <div
                                key={item._id}
                                className="flex items-start gap-3"
                            >

                                {/* Avatar */}

                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-800 text-xs font-semibold">

                                    {item.sender?.name
                                        ?.charAt(0)
                                        ?.toUpperCase() || "?"}

                                </div>


                                <div className="max-w-2xl">

                                    {/* Sender */}

                                    <div className="mb-1 flex items-center gap-2">

                                        <span className="text-xs font-semibold text-gray-300">
                                            {item.sender?.name || "Unknown user"}
                                        </span>

                                        <span className="text-[10px] text-gray-600">
                                            {new Date(
                                                item.createdAt
                                            ).toLocaleTimeString(
                                                [],
                                                {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                }
                                            )}
                                        </span>

                                    </div>


                                    {/* Message */}

                                    <div className="rounded-2xl rounded-tl-md border border-gray-800 bg-gray-900 px-4 py-3 text-sm leading-6 text-gray-200">

                                        {item.content}

                                    </div>

                                </div>

                            </div>

                        ))
                    )}

                    <div ref={messagesEndRef} />

                </div>

            </div>


            {/* -------------------------------------------------------------- */}
            {/* Error */}
            {/* -------------------------------------------------------------- */}

            {error && (

                <div className="px-6 pb-2">

                    <div className="mx-auto max-w-3xl rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-2 text-xs text-red-400">
                        {error}
                    </div>

                </div>

            )}


            {/* -------------------------------------------------------------- */}
            {/* Input */}
            {/* -------------------------------------------------------------- */}

            <div className="border-t border-gray-800 p-4">

                <div className="mx-auto max-w-3xl">

                    <div className="rounded-2xl border border-gray-800 bg-gray-900">

                        <textarea
                            value={message}
                            onChange={(event) =>
                                setMessage(
                                    event.target.value
                                )
                            }
                            onKeyDown={handleKeyDown}
                            rows={3}
                            disabled={sending}
                            placeholder={
                                sending
                                    ? "Sending..."
                                    : "Message workspace members..."
                            }
                            className="w-full resize-none bg-transparent px-5 pt-4 text-sm text-white outline-none placeholder:text-gray-600 disabled:opacity-50"
                        />

                        <div className="flex items-center justify-between px-4 pb-4">

                            <span className="text-[11px] text-gray-700">
                                Enter to send · Shift + Enter for new line
                            </span>

                            <button
                                onClick={handleSend}
                                disabled={
                                    sending ||
                                    !message.trim()
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {sending ? "..." : "➤"}
                            </button>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};


export default MemberChat;