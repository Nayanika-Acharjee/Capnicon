
import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";

import {
    createTask,
    getProjectTasks,
    getListTasks,
    getTaskById,
    updateTask,
    deleteTask,
    archiveTask,
    restoreTask,
    moveTask,
    reorderTasks,
} from "../controllers/task.controller.js";

const router = Router();

router.use(verifyJWT);

router.post("/", createTask);

router.get(
    "/project/:projectId",
    getProjectTasks
);

router.get(
    "/list/:listId",
    getListTasks
);

router.patch("/reorder", reorderTasks);

router.get("/:taskId", getTaskById);

router.patch("/:taskId", updateTask);

router.delete("/:taskId", deleteTask);

router.patch(
    "/:taskId/archive",
    archiveTask
);

router.patch(
    "/:taskId/restore",
    restoreTask
);

router.patch(
    "/:taskId/move",
    moveTask
);

export default router;