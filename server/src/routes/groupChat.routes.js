import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";

import {
    getGroup,
    getMessages,
    sendMessage,
    syncMembers,
} from "../controllers/groupChat.controller.js";


const router = Router();

router.use(verifyJWT);


// Get/create General group
router.get(
    "/:workspaceId",
    getGroup
);


// Get messages
router.get(
    "/:workspaceId/messages",
    getMessages
);


// Send message
router.post(
    "/:workspaceId/messages",
    sendMessage
);


// Sync workspace members into group
router.patch(
    "/:workspaceId/members",
    syncMembers
);


export default router;