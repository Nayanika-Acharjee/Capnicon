import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";

import {
    createWorkspace,
    getMyWorkspaces,
    getAllWorkspaces,
    getWorkspaceById,
    updateWorkspace,
    deleteWorkspace,
    archiveWorkspace,
    restoreWorkspace,
} from "../controllers/workspace.controller.js";

const router = Router();

router.use(verifyJWT);

router.post("/", createWorkspace);

router.get("/", getMyWorkspaces);

router.get(
    "/",
    verifyJWT,
    getAllWorkspaces
);
router.get(
    "/:workspaceId",
   
    getWorkspaceById
);
router.patch(
    "/:workspaceId",
    updateWorkspace
);
router.delete(
    "/:workspaceId",
    deleteWorkspace
);
router.patch(
    "/:workspaceId/archive",
    archiveWorkspace
);
router.patch(
    "/:workspaceId/restore",
    restoreWorkspace
);
export default router;