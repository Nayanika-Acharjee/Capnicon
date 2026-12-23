
import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";

import {
    createProject,
    getMyProjects,
    getWorkspaceProjects,
    getProjectById,
    updateProject,
    deleteProject,
    archiveProject,
    restoreProject,
} from "../controllers/project.controller.js";

const router = Router();

router.use(verifyJWT);

router.post("/", createProject);

router.get("/", getMyProjects);

router.get(
    "/workspace/:workspaceId",
    getWorkspaceProjects
);

router.get("/:projectId", getProjectById);

router.patch("/:projectId", updateProject);

router.delete("/:projectId", deleteProject);

router.patch(
    "/:projectId/archive",
    archiveProject
);

router.patch(
    "/:projectId/restore",
    restoreProject
);

export default router;