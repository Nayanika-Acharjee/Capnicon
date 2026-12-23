import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";

import {
    uploadDocument,
    getWorkspaceDocuments,
    deleteDocument,
} from "../controllers/document.controller.js";


const router = Router();


// Upload document
router.post(
    "/:workspaceId",
    verifyJWT,
    upload.single("file"),
    uploadDocument
);


// Get workspace documents
router.get(
    "/:workspaceId",
    verifyJWT,
    getWorkspaceDocuments
);


// Delete document
router.delete(
    "/:documentId",
    verifyJWT,
    deleteDocument
);


export default router;