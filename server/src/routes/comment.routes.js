import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";

import {
    createComment,
    getTaskComments,
    updateComment,
    deleteComment,
} from "../controllers/comment.controller.js";

const router = Router();

router.post(
    "/",
    verifyJWT,
    createComment
);

router.get(
    "/task/:taskId",
    verifyJWT,
    getTaskComments
);

router.patch(
    "/:commentId",
    verifyJWT,
    updateComment
);

router.delete(
    "/:commentId",
    verifyJWT,
    deleteComment
);

export default router;