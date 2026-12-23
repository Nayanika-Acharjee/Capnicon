import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import chatService from "../../services/chat.service";
import documentService from "../../services/document.service";


const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";

    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};


const getFileIcon = (fileType, fileName) => {
    const extension =
        fileName?.split(".").pop()?.toLowerCase();

    if (fileType?.includes("pdf") || extension === "pdf") {
        return "📕";
    }

    if (
        fileType?.includes("word") ||
        extension === "doc" ||
        extension === "docx"
    ) {
        return "📘";
    }

    if (
        fileType?.includes("image") ||
        ["png", "jpg", "jpeg", "webp"].includes(extension)
    ) {
        return "🖼️";
    }

    if (
        fileType?.includes("text") ||
        extension === "txt"
    ) {
        return "📄";
    }

    return "📎";
};


const Documents = () => {
    const { workspaceId } = useParams();
    const navigate = useNavigate();

    const fileInputRef = useRef(null);

    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [openingChatId, setOpeningChatId] = useState(null);
    const [error, setError] = useState("");


    const loadDocuments = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await documentService.getDocuments(
                    workspaceId
                );

            setDocuments(response.data || []);
        } catch (error) {
            console.error(
                "LOAD DOCUMENTS ERROR:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load documents."
            );
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        if (workspaceId) {
            loadDocuments();
        }
    }, [workspaceId]);
    

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };


   const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
        setUploading(true);
        setError("");

        const response = await documentService.uploadDocument(
            workspaceId,
            file
        );
       
        console.log("UPLOAD RESPONSE:", response);
        
        const uploadedDocument = response.data;

        if (!uploadedDocument?._id) {
            throw new Error("Upload succeeded but document data is missing.");
        }

        setDocuments((current) => [
            uploadedDocument,
            ...current,
        ]);
    } catch (error) {
        console.error(
            "UPLOAD DOCUMENT ERROR:",
            error.response?.data || error
        );

        setError(
            error.response?.data?.message ||
            error.message ||
            "Failed to upload document."
        );
    } finally {
        setUploading(false);
        event.target.value = "";
    }
};
    // Create a backend conversation before navigating. Chat.jsx requires chatId.
    const handleAskAI = async (document) => {
        try {
            setOpeningChatId(document._id);
            setError("");

            const response = await chatService.createBackendChat(workspaceId);
            const newChat = response.data;

            if (!newChat?._id) {
                throw new Error("The conversation was created without a chat ID.");
            }

            navigate(
                `/workspaces/${workspaceId}/chats/${newChat._id}?documentId=${encodeURIComponent(document._id)}`
            );
        } catch (error) {
            console.error(
                "START AI CHAT ERROR:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                error.message ||
                "Failed to start an AI conversation."
            );
        } finally {
            setOpeningChatId(null);
        }
    };


    const handleDelete = async (documentId) => {
        const confirmed =
            window.confirm(
                "Delete this document?"
            );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingId(documentId);
            setError("");

            await documentService.deleteDocument(
                documentId
            );

            setDocuments((current) =>
                current.filter(
                    (document) =>
                        document._id !== documentId
                )
            );
        } catch (error) {
            console.error(
                "DELETE DOCUMENT ERROR:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                "Failed to delete document."
            );
        } finally {
            setDeletingId(null);
        }
    };


    return (
        <div className="min-h-full bg-gray-950 text-white">
            <div className="mx-auto max-w-6xl px-6 py-8">

                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Documents
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Store and manage documents for this workspace.
                        </p>
                    </div>

                    <div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            onChange={handleFileChange}
                        />

                        <button
                            onClick={handleUploadClick}
                            disabled={uploading}
                            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {uploading
                                ? "Uploading..."
                                : "+ Upload document"}
                        </button>
                    </div>
                </div>


                {/* Error */}
                {error && (
                    <div className="mb-6 rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}


                {/* Loading */}
                {loading ? (
                    <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-10 text-center">
                        <p className="text-sm text-gray-500">
                            Loading documents...
                        </p>
                    </div>
                ) : documents.length === 0 ? (

                    /* Empty state */
                    <div className="rounded-2xl border border-dashed border-gray-800 bg-gray-900/30 px-6 py-16 text-center">

                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-2xl">
                            📁
                        </div>

                        <h2 className="text-base font-medium text-gray-200">
                            No documents yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                            Upload PDFs, Word documents, images, or other
                            workspace files. They will become available
                            to this workspace.
                        </p>

                        <button
                            onClick={handleUploadClick}
                            className="mt-5 rounded-xl border border-gray-700 bg-gray-900 px-4 py-2 text-sm text-gray-300 transition hover:border-gray-600 hover:bg-gray-800"
                        >
                            Upload your first document
                        </button>
                    </div>

                ) : (

                    /* Document list */
                    <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900/40">

                        <div className="border-b border-gray-800 px-5 py-4">
                            <p className="text-sm font-medium text-gray-300">
                                {documents.length}{" "}
                                {documents.length === 1
                                    ? "document"
                                    : "documents"}
                            </p>
                        </div>


                        <div className="divide-y divide-gray-800">
                            {documents.map((document) => (
                                <div
                                    key={document._id}
                                    className="flex items-center gap-4 px-5 py-4 transition hover:bg-gray-900"
                                >

                                    {/* Icon */}
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-800 text-xl">
                                        {getFileIcon(
                                            document.fileType,
                                            document.fileName
                                        )}
                                    </div>


                                    {/* Info */}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-gray-200">
                                            {document.fileName}
                                        </p>

                                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-600">
                                            <span>
                                                {formatFileSize(
                                                    document.fileSize
                                                )}
                                            </span>

                                            <span>•</span>

                                            <span>
                                                {document.uploadedBy?.name ||
                                                    "Unknown user"}
                                            </span>

                                            {document.fileType && (
                                                <>
                                                    <span>•</span>

                                                    <span>
                                                        {document.fileType}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>


                                    {/* Ask AI */}
                                    <button
                                        type="button"
                                        onClick={() => handleAskAI(document)}
                                        disabled={openingChatId !== null}
                                        className="rounded-lg px-3 py-2 text-xs font-medium text-indigo-400 transition hover:bg-indigo-500/10 hover:text-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {openingChatId === document._id
                                            ? "Opening..."
                                            : "Ask AI"}
                                    </button>

                                    {/* Open */}
                                    <a
                                        href={document.fileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rounded-lg px-3 py-2 text-xs font-medium text-gray-400 transition hover:bg-gray-800 hover:text-white"
                                    >
                                        Open
                                    </a>


                                    {/* Delete */}
                                    <button
                                        onClick={() =>
                                            handleDelete(
                                                document._id
                                            )
                                        }
                                        disabled={
                                            deletingId ===
                                            document._id
                                        }
                                        className="rounded-lg px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-950/30 disabled:opacity-50"
                                    >
                                        {deletingId === document._id
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Documents;



