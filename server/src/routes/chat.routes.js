import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";

import {
    createChat,
    getChats,
    getChatById,
    deleteChat,
    sendMessage,
    streamMessage,
} from "../controllers/chat.controller.js";

const router = Router();

router.use(verifyJWT);

router.post(
    "/",
    createChat
);

router.get(
    "/workspace/:workspaceId",
    getChats
);

router.get(
    "/:chatId",
    getChatById
);

router.post(
    "/:chatId/messages",
    sendMessage
);

router.post(
    "/:chatId/messages/stream",
    streamMessage
);

router.delete(
    "/:chatId",
    deleteChat
);

export default router;