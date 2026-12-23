import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";

import {
    getWorkspaceDashboard,
} from "../controllers/dashboard.controller.js";

const router = Router();

router.get(
    "/workspace/:workspaceId",
    verifyJWT,
    getWorkspaceDashboard
);

export default router;