

import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import chatService from "../../services/chat.service";
import documentService from "../../services/document.service";

const Chat = () => {
    const { workspaceId, chatId } = useParams();
    const [searchParams] = useSearchParams();
    const requestedDocumentId = searchParams.get("documentId");

    const [chat, setChat] = useState(null);
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [pendingFile, setPendingFile] = useState(null);
    const fileInputRef = useRef(null);

    // Workspace documents
    const [documents, setDocuments] = useState([]);
    const [showDocuments, setShowDocuments] = useState(false);
    const [attachedDocument, setAttachedDocument] = useState(null);

    // -----------------------------------------
    // Load workspace documents
    // -----------------------------------------
    useEffect(() => {
        const loadDocuments = async () => {
            try {
                const response =
                    await documentService.getDocuments(workspaceId);

                setDocuments(response.data || []);
            } catch (error) {
                console.error(
                    "LOAD DOCUMENTS ERROR:",
                    error.response?.data || error
                );
            }
        };

        if (workspaceId) {
            loadDocuments();
        }
    }, [workspaceId]);

    // -----------------------------------------
    // Preselect a document when opened from
    // the Documents page using ?documentId=...
    // -----------------------------------------
    useEffect(() => {
        if (!requestedDocumentId || documents.length === 0) {
            return;
        }

        const requestedDocument = documents.find(
            (document) => document._id === requestedDocumentId
        );

        if (requestedDocument) {
            setAttachedDocument(requestedDocument);
        }
    }, [documents, requestedDocumentId]);

    // -----------------------------------------
    // Send message to Gemini using streaming
    // -----------------------------------------
    const sendMessageToGemini = async (
        userMessage,
        documentId = attachedDocument?._id || requestedDocumentId || null
    ) => {
        if (!userMessage.trim()) {
            return;
        }

        const userMessageId = crypto.randomUUID();
        const assistantMessageId = crypto.randomUUID();

        const newUserMessage = {
            id: userMessageId,
            role: "user",
            content: userMessage.trim(),
            createdAt: new Date().toISOString(),
        };

        const newAssistantMessage = {
            id: assistantMessageId,
            role: "model",
            content: "",
            createdAt: new Date().toISOString(),
        };

        try {
            setSending(true);

            // Immediately display both messages.
            setChat((previous) => ({
                ...previous,
                messages: [
                    ...previous.messages,
                    newUserMessage,
                    newAssistantMessage,
                ],
            }));

            // Stream Gemini's response with optional document context.
            await chatService.streamMessage(
                chatId,
                userMessage.trim(),
                (chunk) => {
                    setChat((previous) => ({
                        ...previous,
                        messages: previous.messages.map((item) =>
                            item.id === assistantMessageId
                                ? {
                                    ...item,
                                    content: item.content + chunk,
                                }
                                : item
                        ),
                    }));
                },
                documentId
            );

            // Fetch saved conversation to synchronize
            // MongoDB IDs, timestamps and generated title.
            const response = await chatService.getChatById(chatId);

            const updatedChat = response.data;

            setChat({
                ...updatedChat,
                messages: updatedChat.messages.map((item) => ({
                    id: item._id || crypto.randomUUID(),
                    role: item.role,
                    content: item.content,
                    createdAt: item.createdAt,
                })),
            });

        } catch (error) {
            console.error(
                "GEMINI STREAMING ERROR:",
                error.response?.data || error
            );

            // Remove optimistic messages if generation fails.
            setChat((previous) => ({
                ...previous,
                messages: previous.messages.filter(
                    (item) =>
                        item.id !== userMessageId &&
                        item.id !== assistantMessageId
                ),
            }));

            throw error;

        } finally {
            setSending(false);
        }
    };

    // -----------------------------------------
    // Load chat from backend
    // -----------------------------------------
    useEffect(() => {
        const loadChat = async () => {
            try {
                const response =
                    await chatService.getChatById(chatId);

                const backendChat = response.data;

                const formattedChat = {
                    ...backendChat,
                    messages: backendChat.messages.map((item) => ({
                        id: item._id || crypto.randomUUID(),
                        role: item.role,
                        content: item.content,
                        createdAt: item.createdAt,
                    })),
                };

                setChat(formattedChat);

                // -----------------------------------------
                // Check for message coming from Overview
                // -----------------------------------------

                const storageKey =
                    `capnicon_initial_message_${chatId}`;

                const initialMessage =
                    sessionStorage.getItem(storageKey);

                if (
                    initialMessage &&
                    formattedChat.messages.length === 0
                ) {
                    // Remove immediately so refresh
                    // doesn't send the message twice.
                    sessionStorage.removeItem(storageKey);

                    await sendMessageToGemini(initialMessage);
                }

            } catch (error) {
                console.error(
                    "LOAD CHAT ERROR:",
                    error.response?.data || error
                );

                setChat(null);
            }
        };

        if (chatId) {
            loadChat();
        }
    }, [chatId]);

    // -----------------------------------------
    // Select a local PDF from the computer
    // -----------------------------------------
    const handleFileSelection = (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        const isPdf =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPdf) {
            window.alert("Please select a PDF file.");
            return;
        }

        setPendingFile(file);
        setAttachedDocument(null);
        setShowDocuments(false);
    };

    // -----------------------------------------
    // Select an existing workspace document
    // -----------------------------------------
    const handleAttachDocument = (document) => {
        setAttachedDocument(document);
        setPendingFile(null);
        setShowDocuments(false);
    };

    // -----------------------------------------
    // Remove the selected document/file
    // -----------------------------------------
    const removeAttachedDocument = () => {
        setAttachedDocument(null);
        setPendingFile(null);
    };

    // -----------------------------------------
    // Normal chat send button
    // Upload a newly selected PDF before streaming.
    // -----------------------------------------
    const sendMessage = async () => {
        if (!message.trim() || !chat || sending || uploading) {
            return;
        }

        const userMessage = message.trim();
        let documentId =
            attachedDocument?._id ||
            requestedDocumentId ||
            null;

        setMessage("");

        try {
            if (pendingFile) {
                setUploading(true);

                const uploadResponse =
                    await documentService.uploadDocument(
                        workspaceId,
                        pendingFile
                    );

                // Handle the common API response shapes:
                // { data: document }, { document }, or document directly.
                const uploadedDocument =
                    uploadResponse?.data?.data ||
                    uploadResponse?.data ||
                    uploadResponse?.document ||
                    uploadResponse;

                if (!uploadedDocument?._id) {
                    throw new Error(
                        "The server did not return a document ID after upload."
                    );
                }

                documentId = uploadedDocument._id;

                setDocuments((previous) => [
                    uploadedDocument,
                    ...previous.filter(
                        (item) => item._id !== uploadedDocument._id
                    ),
                ]);

                setAttachedDocument(uploadedDocument);
                setPendingFile(null);
                setUploading(false);
            }

            await sendMessageToGemini(userMessage, documentId);
        } catch (error) {
            console.error(
                "MESSAGE / DOCUMENT UPLOAD ERROR:",
                error.response?.data || error
            );
            setMessage(userMessage);
        } finally {
            setUploading(false);
        }
    };

    // -----------------------------------------
    // Chat loading / not found
    // -----------------------------------------
    if (!chat) {
        return (
            <div className="flex flex-1 items-center justify-center bg-gray-950 text-gray-500">
                Conversation not found.
            </div>
        );
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col bg-gray-950 text-white">

            {/* ================= CHAT HEADER ================= */}

            <header className="border-b border-gray-800 px-6 py-4">

                <h1 className="text-sm font-semibold">
                    {chat.title}
                </h1>

                <p className="mt-1 text-xs text-gray-600">
                    Workspace conversation
                </p>

            </header>

            {/* ================= MESSAGES ================= */}

            <div className="flex-1 overflow-y-auto px-6 py-8">

                <div className="mx-auto max-w-3xl space-y-6">

                    {chat.messages.length === 0 ? (

                        <div className="flex min-h-[50vh] items-center justify-center text-center">

                            <div>

                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-2xl">
                                    ✨
                                </div>

                                <h2 className="mt-5 text-xl font-semibold">
                                    Start a conversation
                                </h2>

                                <p className="mt-2 text-sm text-gray-500">
                                    Ask anything about this workspace.
                                </p>

                            </div>

                        </div>

                    ) : (

                        chat.messages.map((item) => (

                            <div
                                key={item.id}
                                className={
                                    item.role === "user"
                                        ? "flex justify-end"
                                        : "flex justify-start"
                                }
                            >

                                <div
                                    className={
                                        item.role === "user"
                                            ? "max-w-2xl rounded-2xl rounded-br-md bg-indigo-600 px-5 py-3 text-sm leading-6"
                                            : "max-w-2xl rounded-2xl rounded-bl-md border border-gray-800 bg-gray-900 px-5 py-3 text-sm leading-6"
                                    }
                                >

                                    {/* Render user messages normally.
                                        Render Gemini responses as Markdown. */}

                                    {item.role === "model" ? (

                                        <div className="chat-markdown min-w-0 break-words">

                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                components={{
                                                    h1: ({ children }) => (
                                                        <h1 className="mb-3 mt-5 text-xl font-bold text-white first:mt-0">
                                                            {children}
                                                        </h1>
                                                    ),

                                                    h2: ({ children }) => (
                                                        <h2 className="mb-3 mt-5 text-lg font-bold text-white first:mt-0">
                                                            {children}
                                                        </h2>
                                                    ),

                                                    h3: ({ children }) => (
                                                        <h3 className="mb-2 mt-4 text-base font-semibold text-white">
                                                            {children}
                                                        </h3>
                                                    ),

                                                    p: ({ children }) => (
                                                        <p className="mb-3 leading-7 last:mb-0">
                                                            {children}
                                                        </p>
                                                    ),

                                                    ul: ({ children }) => (
                                                        <ul className="mb-3 list-disc space-y-1 pl-6">
                                                            {children}
                                                        </ul>
                                                    ),

                                                    ol: ({ children }) => (
                                                        <ol className="mb-3 list-decimal space-y-1 pl-6">
                                                            {children}
                                                        </ol>
                                                    ),

                                                    li: ({ children }) => (
                                                        <li className="pl-1">
                                                            {children}
                                                        </li>
                                                    ),

                                                    pre: ({ children }) => (
                                                        <pre className="my-4 max-w-full overflow-x-auto rounded-lg border border-gray-700 bg-gray-950 p-4 text-sm leading-6">
                                                            {children}
                                                        </pre>
                                                    ),

                                                    code: ({ children, className }) => {
                                                        const isBlock = Boolean(className);

                                                        return isBlock ? (
                                                            <code className={`${className} font-mono text-indigo-200`}>
                                                                {children}
                                                            </code>
                                                        ) : (
                                                            <code className="rounded bg-gray-950 px-1.5 py-0.5 font-mono text-indigo-300">
                                                                {children}
                                                            </code>
                                                        );
                                                    },

                                                    blockquote: ({ children }) => (
                                                        <blockquote className="my-3 border-l-4 border-indigo-500 pl-4 text-gray-400">
                                                            {children}
                                                        </blockquote>
                                                    ),

                                                    a: ({ href, children }) => (
                                                        <a
                                                            href={href}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-indigo-400 underline hover:text-indigo-300"
                                                        >
                                                            {children}
                                                        </a>
                                                    ),

                                                    table: ({ children }) => (
                                                        <div className="my-4 max-w-full overflow-x-auto">
                                                            <table className="w-full border-collapse text-left text-sm">
                                                                {children}
                                                            </table>
                                                        </div>
                                                    ),

                                                    th: ({ children }) => (
                                                        <th className="border border-gray-700 bg-gray-800 px-3 py-2 font-semibold">
                                                            {children}
                                                        </th>
                                                    ),

                                                    td: ({ children }) => (
                                                        <td className="border border-gray-700 px-3 py-2">
                                                            {children}
                                                        </td>
                                                    ),

                                                    hr: () => (
                                                        <hr className="my-4 border-gray-700" />
                                                    ),

                                                    strong: ({ children }) => (
                                                        <strong className="font-bold text-white">
                                                            {children}
                                                        </strong>
                                                    ),
                                                }}
                                            >
                                                {item.content || ""}
                                            </ReactMarkdown>

                                        </div>

                                    ) : (

                                        item.content

                                    )}

                                </div>

                            </div>

                        ))

                    )}

                    {/* Gemini thinking indicator */}

                    {sending && (

                        <div className="flex justify-start">

                            <div className="rounded-2xl rounded-bl-md border border-gray-800 bg-gray-900 px-5 py-3 text-sm text-gray-500">

                                Gemini is thinking...

                            </div>

                        </div>

                    )}

                </div>

            </div>

            {/* ================= COMPOSER ================= */}

            <div className="border-t border-gray-800 p-4">

                <div className="mx-auto max-w-3xl">

                    <div className="rounded-2xl border border-gray-800 bg-gray-900">

                        {/* ================= ATTACHED DOCUMENT ================= */}

                        {(attachedDocument || pendingFile) && (

                            <div className="flex items-center gap-3 border-b border-gray-800 px-5 py-3">

                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-lg">
                                    📄
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm text-white">
                                        {pendingFile?.name || attachedDocument?.fileName}
                                    </p>

                                    <p className="mt-1 text-[11px] text-gray-500">
                                        {pendingFile
                                            ? "PDF selected · will upload when you send"
                                            : "Workspace document attached"}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={removeAttachedDocument}
                                    disabled={sending || uploading}
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-800 hover:text-white disabled:opacity-50"
                                >
                                    ×
                                </button>
                            </div>
                        )}

                        {/* ================= MESSAGE INPUT ================= */}

                        <textarea
                            value={message}
                            onChange={(event) =>
                                setMessage(event.target.value)
                            }
                            onKeyDown={(event) => {

                                if (
                                    event.key === "Enter" &&
                                    !event.shiftKey
                                ) {

                                    event.preventDefault();

                                    sendMessage();

                                }

                            }}
                            rows={3}
                            disabled={sending || uploading}
                            placeholder={
                                uploading
                                    ? "Uploading PDF..."
                                    : sending
                                        ? "AI is thinking..."
                                        : attachedDocument || pendingFile
                                            ? "Ask something about this document..."
                                            : "Continue the conversation..."
                            }
                            className="w-full resize-none bg-transparent px-5 pt-4 text-sm text-white outline-none placeholder:text-gray-600 disabled:opacity-50"
                        />

                        {/* ================= ACTION BAR ================= */}

                        <div className="flex items-center justify-between px-4 pb-4">

                            {/* LEFT ACTIONS */}

                            <div className="relative flex items-center gap-2">

                                {/* ATTACH */}

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="application/pdf,.pdf"
                                    className="hidden"
                                    onChange={handleFileSelection}
                                />

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={sending || uploading}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-gray-400 transition hover:bg-gray-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    📎 Attach PDF
                                </button>

                                {/* DOCUMENTS */}

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowDocuments((current) => !current)
                                    }
                                    disabled={sending || uploading}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-gray-400 transition hover:bg-gray-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    📄 Documents
                                </button>

                                {/* ================= DOCUMENT PICKER ================= */}

                                {showDocuments && (

                                    <div className="absolute bottom-12 left-0 z-50 w-80 overflow-hidden rounded-xl border border-gray-800 bg-gray-950 shadow-2xl">

                                        {/* HEADER */}

                                        <div className="border-b border-gray-800 px-4 py-3">

                                            <p className="text-sm font-medium text-white">
                                                Attach workspace document
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Select a document to use with Gemini.
                                            </p>

                                        </div>

                                        {/* DOCUMENT LIST */}

                                        <div className="max-h-64 overflow-y-auto p-2">

                                            {documents.length === 0 ? (

                                                <div className="px-3 py-6 text-center">

                                                    <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-900 text-lg">
                                                        📄
                                                    </div>

                                                    <p className="text-sm text-gray-500">
                                                        No workspace documents yet.
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-700">
                                                        Upload a document from the Documents section.
                                                    </p>

                                                </div>

                                            ) : (

                                                documents.map((document) => (

                                                    <button
                                                        key={document._id}
                                                        type="button"
                                                        onClick={() =>
                                                            handleAttachDocument(document)
                                                        }
                                                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-gray-900"
                                                    >

                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-lg">
                                                            📄
                                                        </div>

                                                        <div className="min-w-0 flex-1">

                                                            <p className="truncate text-sm text-white">
                                                                {document.fileName}
                                                            </p>

                                                            <p className="mt-1 truncate text-[11px] text-gray-500">
                                                                {document.fileType || "Document"}
                                                            </p>

                                                        </div>

                                                    </button>

                                                ))

                                            )}

                                        </div>

                                    </div>

                                )}

                            </div>

                            {/* SEND */}

                            <button
                                onClick={sendMessage}
                                disabled={
                                    sending ||
                                    uploading ||
                                    !message.trim()
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                {uploading ? "↑" : sending ? "..." : "➤"}

                            </button>

                        </div>

                    </div>

                    <p className="mt-2 text-center text-[11px] text-gray-700">
                        {uploading ? "Uploading PDF..." : "Enter to send · Shift + Enter for new line"}
                    </p>

                </div>

            </div>

        </div>
    );
};

export default Chat;