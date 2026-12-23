
import { Router } from "express";

import {
    register,
    login,
    logout,
    getCurrentUser,
    googleLogin,
    forgotPassword,
    resetPassword,
    sendVerificationEmail,
    verifyEmail,
    refreshAccessToken,
    updateProfile,
    uploadAvatar,
    changePassword,
} from "../controllers/auth.controller.js";

import verifyJWT from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";
import passport from "../config/passport.js";

const router = Router();

// Authentication
router.post("/register", register);
router.post("/login", login);

router.post(
    "/logout",
    verifyJWT,
    logout
);

router.get(
    "/me",
    verifyJWT,
    getCurrentUser
);

// Password reset
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Email verification
router.post(
    "/verify-email",
    verifyJWT,
    sendVerificationEmail
);

router.get(
    "/verify-email/:token",
    verifyEmail
);

// Refresh token
router.post(
    "/refresh-token",
    refreshAccessToken
);

// Google OAuth
router.get(
    "/google",
    passport.authenticate("google", {
        scope: ["profile", "email"],
    })
);

router.get(
    "/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: "/login",
    }),
    googleLogin
);

// Profile management
router.patch(
    "/profile",
    verifyJWT,
    updateProfile
);

// Avatar upload
router.post(
    "/avatar",
    verifyJWT,
    upload.single("avatar"),
    uploadAvatar
);

// Change password
router.patch(
    "/change-password",
    verifyJWT,
    changePassword
);

export default router;
