import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import authService from "../services/auth.service.js";
import passwordService from "../services/password.service.js";
import emailVerificationService from "../services/emailVerification.service.js";
import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import User from "../models/user.js";
//register
const register = asyncHandler(async (req, res) => {
    const user = await authService.register(req.body);

    res.status(201).json(
        new ApiResponse(
            201,
            "User registered successfully",
            user
        )
    );
});



/*-----------login----------*/

const login = asyncHandler(async (req, res) => {

    const { user, accessToken, refreshToken } =
        await authService.login(req.body);

    const options = {
        httpOnly: true,
        secure: false, // we'll change to true in production
        sameSite: "lax",
    };

   //httponlycookie

    res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                "Login successful",
                user
            )
        );
});

//currentuser

const getCurrentUser = asyncHandler(async (req, res) => {

    res.status(200).json(
        new ApiResponse(
            200,
            "Current user fetched successfully",
            req.user
        )
    );

});

//logout

const logout = asyncHandler(async (req, res) => {

    await authService.logout(req.user._id);

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    };

    res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new ApiResponse(
                200,
                "Logged out successfully"
            )
        );

});

//googlelogin

const googleLogin = asyncHandler(async (req, res) => {

    const user = req.user;

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;

    await user.save({
        validateBeforeSave: false,
    });

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    };

    res
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .redirect(process.env.CLIENT_URL);

});

//forgetpassword

const forgotPassword = asyncHandler(async (req, res) => {

    const { email } = req.body;

    await passwordService.forgotPassword(email);

    return res.status(200).json(
        new ApiResponse(
            200,
            "Password reset email sent"
        )
    );

});
//reset password
const resetPassword = asyncHandler(async (req, res) => {

    const { token } = req.params;
    const { password } = req.body;

    await passwordService.resetPassword(token, password);

    return res.status(200).json(
        new ApiResponse(
            200,
            "Password reset successfully"
        )
    );

});

//send email verification  mail
const sendVerificationEmail = asyncHandler(async (req, res) => {

    await emailVerificationService.sendVerificationEmail(
        req.user._id
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Verification email sent"
        )
    );

});

//verify email(usr implementation)
const verifyEmail = asyncHandler(async (req, res) => {

    await emailVerificationService.verifyEmail(
        req.params.token
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Email verified successfully"
        )
    );

});
//refresh  access token

const refreshAccessToken = asyncHandler(async (req, res) => {

    const incomingRefreshToken =
        req.cookies?.refreshToken ||
        req.body.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized request");
    }

    const decodedToken = jwt.verify(
        incomingRefreshToken,
        process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken._id);

    if (!user) {
        throw new ApiError(401, "Invalid refresh token");
    }

    if (incomingRefreshToken !== user.refreshToken) {
        throw new ApiError(401, "Refresh token is expired or used");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;

    await user.save({
        validateBeforeSave: false,
    });

    const options = {
        httpOnly: true,
        secure: false, // change to true in production
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                "Access token refreshed successfully",
                {
                    accessToken,
                    refreshToken,
                }
            )
        );

});

/* UPDATE PROFILE */

const updateProfile = asyncHandler(async (req, res) => {
    const user = await authService.updateProfile(
        req.user._id,
        req.body
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Profile updated successfully",
            user
        )
    );
});

/* UPLOAD AVATAR */

const uploadAvatar = asyncHandler(async (req, res) => {
    if (!req.file) {
        throw new ApiError(400, "Please select an image");
    }

    if (!req.file.mimetype?.startsWith("image/")) {
        throw new ApiError(400, "Only image files are allowed");
    }

    const user = await authService.uploadAvatar(
        req.user._id,
        req.file
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Profile avatar updated successfully",
            user
        )
    );
});

/* CHANGE PASSWORD */

const changePassword = asyncHandler(async (req, res) => {
    await authService.changePassword(
        req.user._id,
        req.body
    );

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    };

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new ApiResponse(
                200,
                "Password changed successfully. Please log in again."
            )
        );
});

export {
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
};
