import { Router } from "express";

import verifyJWT from "../middlewares/auth.middleware.js";

import {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
} from "../controllers/notification.controller.js";


const router = Router();


router.get(
    "/",
    verifyJWT,
    getMyNotifications
);


router.patch(
    "/read-all",
    verifyJWT,
    markAllAsRead
);


router.patch(
    "/:notificationId/read",
    verifyJWT,
    markAsRead
);


router.delete(
    "/:notificationId",
    verifyJWT,
    deleteNotification
);


export default router;