
import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";

import {
    createList,
    getProjectLists,
    getListById,
    updateList,
    deleteList,
    archiveList,
    restoreList,
    reorderLists,
} from "../controllers/list.controller.js";

const router = Router();

router.use(verifyJWT);

router.post("/", createList);

router.get(
    "/project/:projectId",
    getProjectLists
);

router.patch("/reorder", reorderLists);

router.get("/:listId", getListById);

router.patch("/:listId", updateList);

router.delete("/:listId", deleteList);

router.patch(
    "/:listId/archive",
    archiveList
);

router.patch(
    "/:listId/restore",
    restoreList
);

export default router;