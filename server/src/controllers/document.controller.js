
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import documentService from "../services/document.service.js";

const uploadDocument = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;

    if (!req.file) {
        throw new ApiError(400, "No file uploaded");
    }

    const document = await documentService.uploadDocument({
        workspaceId,
        userId: req.user._id,
        file: req.file,
    });

    // Never expose extracted PDF text to the frontend.
    const safeDocument = document.toObject();
    delete safeDocument.extractedText;

    return res.status(201).json(
        new ApiResponse(
            201,
            "Document uploaded successfully",
            safeDocument
        )
    );
});

const getWorkspaceDocuments = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;

    const documents = await documentService.getWorkspaceDocuments(
        workspaceId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Documents fetched successfully",
            documents
        )
    );
});

const deleteDocument = asyncHandler(async (req, res) => {
    const { documentId } = req.params;

    await documentService.deleteDocument(
        documentId,
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Document deleted successfully",
            null
        )
    );
});

export {
    uploadDocument,
    getWorkspaceDocuments,
    deleteDocument,
};
