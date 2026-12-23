
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import cloudinary from "../utils/cloudinary.js";
import fs from "fs/promises";

/* REGISTER */

const register = async ({ name, email, password }) => {
    const existingUser = await User.findOne({
        email: email?.toLowerCase().trim(),
    });

    if (existingUser) {
        throw new ApiError(409, "Email already exists");
    }

    const user = new User({
        name,
        email,
        password,
    });

    await user.save();

    return User.findById(user._id)
        .select("-password -refreshToken");
};

/* LOGIN */

const login = async ({ email, password }) => {
    const user = await User.findOne({
        email: email?.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
        throw new ApiError(401, "Invalid credentials");
    }

    if (!user.password) {
        throw new ApiError(
            400,
            "This account does not have a password. Please use Google login."
        );
    }

    const isPasswordValid =
        await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });

    const loggedInUser = await User.findById(user._id)
        .select("-password -refreshToken");

    return {
        user: loggedInUser,
        accessToken,
        refreshToken,
    };
};

/* LOGOUT */

const logout = async (userId) => {
    await User.findByIdAndUpdate(
        userId,
        {
            $set: {
                refreshToken: "",
            },
        }
    );
};

/* UPDATE PROFILE */

const updateProfile = async (userId, { name }) => {
    if (!name || typeof name !== "string") {
        throw new ApiError(400, "Name is required");
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
        throw new ApiError(
            400,
            "Name must be between 2 and 50 characters"
        );
    }

    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    user.name = trimmedName;

    await user.save();

    return User.findById(userId)
        .select("-password -refreshToken");
};

/* UPLOAD AVATAR */

const uploadAvatar = async (userId, file) => {
    if (!file) {
        throw new ApiError(400, "Please select an image");
    }

    try {
        const result = await cloudinary.uploader.upload(
            file.path,
            {
                folder: "capnicon/avatars",
                resource_type: "image",
            }
        );

        const user = await User.findById(userId);

        if (!user) {
            throw new ApiError(404, "User not found");
        }

        user.avatar = result.secure_url;

        await user.save();

        return User.findById(userId)
            .select("-password -refreshToken");
    } finally {
        await fs.unlink(file.path).catch(() => {});
    }
};

/* CHANGE PASSWORD */

const changePassword = async (
    userId,
    { currentPassword, newPassword }
) => {
    if (!currentPassword || !newPassword) {
        throw new ApiError(
            400,
            "Current password and new password are required"
        );
    }

    if (newPassword.length < 6) {
        throw new ApiError(
            400,
            "New password must contain at least 6 characters"
        );
    }

    const user = await User.findById(userId)
        .select("+password");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.provider === "google" || !user.password) {
        throw new ApiError(
            400,
            "Password changes are unavailable for Google accounts"
        );
    }

    const isPasswordValid =
        await user.isPasswordCorrect(currentPassword);

    if (!isPasswordValid) {
        throw new ApiError(
            401,
            "Current password is incorrect"
        );
    }

    user.password = newPassword;

    // The existing User pre-save hook hashes this password.
    await user.save();

    // Invalidate the existing refresh token so the user
    // must authenticate again after changing their password.
    user.refreshToken = "";

    await user.save({ validateBeforeSave: false });

    return true;
};

export default {
    register,
    login,
    logout,
    updateProfile,
    uploadAvatar,
    changePassword,
};
