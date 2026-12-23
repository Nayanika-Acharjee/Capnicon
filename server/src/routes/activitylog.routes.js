import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";

import {
    getWorkspaceLogs,
} from "../controllers/activityLog.controller.js";

const router = Router();

router.get(
    "/:workspaceId",
    verifyJWT,
    getWorkspaceLogs
);

export default router;