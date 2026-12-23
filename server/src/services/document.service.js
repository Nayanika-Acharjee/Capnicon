
import fs from "fs";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mongoose from "mongoose";

import Document from "../models/document.js";
import Workspace from "../models/workspace.js";
import WorkspaceMember from "../models/workspaceMember.model.js";

import cloudinary from "../utils/cloudinary.js";
import ApiError from "../utils/ApiError.js";

// Check whether the user can access this workspace
const checkWorkspaceAccess = async (workspaceId, userId) => {
    const workspace = await Workspace.findOne({
        _id: workspaceId,
        isArchived: false,
    });

    if (!workspace) {
        throw new ApiError(404, "Workspace not found");
    }

    const isOwner =
        workspace.owner.toString() === userId.toString();

    if (isOwner) {
        return workspace;
    }

    const member = await WorkspaceMember.findOne({
        workspace: workspaceId,
        user: userId,
    });

    if (!member) {
        throw new ApiError(
            403,
            "You are not a member of this workspace"
        );
    }

    return workspace;
};

// Identify PDF documents
const isPdfFile = (file) => {
    const mimeType = (
        file?.fileType ||
        file?.mimetype ||
        ""
    ).toLowerCase();

    const fileName = (
        file?.fileName ||
        file?.originalname ||
        ""
    ).toLowerCase();

    return (
        mimeType.includes("pdf") ||
        fileName.endsWith(".pdf")
    );
};

// Extract readable text from a PDF buffer
const extractPdfTextFromBuffer = async (buffer) => {
  const parsed = await pdfParse(buffer);
    return (parsed.text || "")
        .replace(/\u0000/g, " ")
        .trim();
};

// Read the temporary uploaded PDF
const extractPdfTextFromPath = async (filePath) => {
    const buffer = await fs.promises.readFile(filePath);

    return extractPdfTextFromBuffer(buffer);
};

// Upload document
const uploadDocument = async ({
    workspaceId,
    userId,
    file,
}) => {
    const workspace = await checkWorkspaceAccess(
        workspaceId,
        userId
    );

    if (!file) {
        throw new ApiError(400, "No file uploaded");
    }

    let extractedText = "";
    let result;

    try {
        // Extract PDF text before deleting the temporary file
        if (
            isPdfFile({
                mimetype: file.mimetype,
                originalname: file.originalname,
            })
        ) {
            try {
                extractedText = await extractPdfTextFromPath(
                    file.path
                );

                if (!extractedText) {
                    console.warn(
                        `No selectable text found in PDF: ${file.originalname}`
                    );
                }
            } catch (error) {
                console.error(
                    "PDF TEXT EXTRACTION ERROR:",
                    error
                );

                throw new ApiError(
                    422,
                    "Could not read text from this PDF. If it is a scanned PDF, OCR is needed before AI can search it."
                );
            }
        }

        const isImage = file.mimetype.startsWith("image/");
        const isVideo = file.mimetype.startsWith("video/");

        // Existing Cloudinary upload logic
        result = await cloudinary.uploader.upload(
            file.path,
            {
                resource_type: isImage
                    ? "image"
                    : isVideo
                        ? "video"
                        : "raw",
                folder: "capnicon/documents",
            }
        );

    } finally {
        // Existing temporary file cleanup
        if (file.path && fs.existsSync(file.path)) {
            try {
                fs.unlinkSync(file.path);
            } catch (cleanupError) {
                console.error(
                    "Temporary file cleanup failed:",
                    cleanupError
                );
            }
        }
    }

    // Save document and extracted PDF text
    const document = await Document.create({
        workspace: workspace._id,
        uploadedBy: userId,
        fileName: file.originalname,
        fileUrl: result.secure_url,
        publicId: result.public_id,
        fileType: file.mimetype,
        fileSize: file.size,

        extractedText,
        indexedAt: extractedText ? new Date() : null,
    });

    return document;
};

// Get documents for a workspace
const getWorkspaceDocuments = async (
    workspaceId,
    userId
) => {
    await checkWorkspaceAccess(workspaceId, userId);

    // Never expose extracted PDF text in the documents list
    return Document.find({
        workspace: workspaceId,
    })
        .select("-extractedText")
        .sort({ createdAt: -1 });
};

// Split extracted text into overlapping chunks
const splitIntoChunks = (
    text,
    chunkSize = 1200,
    overlap = 180
) => {
    const normalized = text.replace(/\s+/g, " ").trim();

    if (!normalized) return [];

    const chunks = [];
    let start = 0;

    while (start < normalized.length) {
        const end = Math.min(
            start + chunkSize,
            normalized.length
        );

        const chunk = normalized
            .slice(start, end)
            .trim();

        if (chunk) {
            chunks.push(chunk);
        }

        if (end >= normalized.length) break;

        start = end - overlap;
    }

    return chunks;
};

// Common words that do not help retrieval
const STOP_WORDS = new Set([
    "the", "a", "an", "and", "or", "but", "is", "are",
    "was", "were", "be", "been", "being", "to", "of",
    "in", "on", "for", "from", "by", "with", "about",
    "as", "at", "it", "this", "that", "these", "those",
    "i", "you", "we", "they", "he", "she", "my", "your",
    "our", "their", "can", "could", "would", "should",
    "do", "does", "did", "have", "has", "had", "please",
    "document", "file", "uploaded", "tell", "show", "give",
    "summarize", "summary", "explain", "find", "according",
    "what", "which", "who", "when", "where", "why", "how",
    "into", "there", "here", "me",
]);

// Rank chunks based on the user's question
const rankChunks = (chunks, query, limit = 7) => {
    const terms = [
        ...new Set(
            (
                query.toLowerCase().match(
                    /[a-z0-9][a-z0-9_-]{1,}/g
                ) || []
            ).filter((term) => !STOP_WORDS.has(term))
        ),
    ];

    const ranked = chunks.map((text, index) => {
        const lower = text.toLowerCase();
        let score = 0;

        for (const term of terms) {
            const escaped = term.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const matches = lower.match(
                new RegExp(escaped, "g")
            );

            if (matches) {
                score +=
                    Math.min(matches.length, 5) *
                    (term.length > 5 ? 2 : 1);
            }
        }

        return { text, index, score };
    });

    ranked.sort(
        (a, b) =>
            b.score - a.score ||
            a.index - b.index
    );

    // If no query terms match, use the beginning of the document
    const selected = ranked.some(
        (item) => item.score > 0
    )
        ? ranked
            .filter((item) => item.score > 0)
            .slice(0, limit)
        : ranked
            .sort((a, b) => a.index - b.index)
            .slice(0, Math.min(4, limit));

    return selected
        .sort((a, b) => a.index - b.index)
        .map((item) => item.text);
};

// Extract text from older documents when first used
const ensureDocumentText = async (document) => {
    if (document.extractedText?.trim()) {
        return document.extractedText;
    }

    if (!isPdfFile(document)) {
        throw new ApiError(
            415,
            "AI document search currently supports text-based PDF files only."
        );
    }

    // Download the existing Cloudinary PDF
    const response = await fetch(document.fileUrl);

    if (!response.ok) {
        throw new ApiError(
            502,
            "Could not download the stored PDF for indexing."
        );
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let extractedText;

    try {
        extractedText =
            await extractPdfTextFromBuffer(buffer);
    } catch (error) {
        console.error(
            "EXISTING PDF INDEX ERROR:",
            error
        );

        throw new ApiError(
            422,
            "Could not extract searchable text from this PDF."
        );
    }

    if (!extractedText) {
        throw new ApiError(
            422,
            "This PDF has no selectable text. Scanned PDFs need OCR before AI can search them."
        );
    }

    document.extractedText = extractedText;
    document.indexedAt = new Date();

    await document.save();

    return extractedText;
};

// Retrieve relevant document context for Gemini
const getDocumentContext = async ({
    documentId,
    userId,
    workspaceId,
    query,
}) => {
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
        throw new ApiError(400, "Invalid document ID");
    }

    await checkWorkspaceAccess(workspaceId, userId);

    const document = await Document.findById(documentId);

    if (!document) {
        throw new ApiError(404, "Document not found");
    }

    if (
        document.workspace.toString() !==
        workspaceId.toString()
    ) {
        throw new ApiError(
            403,
            "This document does not belong to the current workspace"
        );
    }

    const extractedText =
        await ensureDocumentText(document);

    const chunks = splitIntoChunks(extractedText);

    if (chunks.length === 0) {
        throw new ApiError(
            422,
            "No searchable text was found in this PDF."
        );
    }

    const relevantChunks = rankChunks(
        chunks,
        query || "",
        7
    );

    return (
        `Attached document: ${document.fileName}\n` +
        `The following excerpts were retrieved from the document. ` +
        `Base document-specific answers only on these excerpts. ` +
        `If the answer is not present, say so.\n\n` +
        relevantChunks
            .map(
                (chunk, index) =>
                    `[Excerpt ${index + 1}]\n${chunk}`
            )
            .join("\n\n")
    );
};

// Delete document
const deleteDocument = async (
    documentId,
    userId
) => {
    const document = await Document.findById(documentId);

    if (!document) {
        throw new ApiError(404, "Document not found");
    }

    await checkWorkspaceAccess(
        document.workspace,
        userId
    );

    await cloudinary.uploader.destroy(
        document.publicId,
        {
            resource_type: "raw",
        }
    );

    await document.deleteOne();
};

export default {
    checkWorkspaceAccess,
    uploadDocument,
    getWorkspaceDocuments,
    getDocumentContext,
    deleteDocument,
};
