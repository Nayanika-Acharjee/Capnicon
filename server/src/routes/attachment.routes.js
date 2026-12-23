import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";

import {
    uploadAttachment,
    getTaskAttachments,
    deleteAttachment,
} from "../controllers/attachment.controller.js";

const router = Router();

router.post(
    "/:taskId",
    verifyJWT,
    upload.single("file"),
    uploadAttachment
);

router.get(
    "/:taskId",
    verifyJWT,
    getTaskAttachments
);

router.delete(
    "/:attachmentId",
    verifyJWT,
    deleteAttachment
);

export default router;