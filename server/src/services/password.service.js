import crypto from "crypto";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import sendEmail from "../utils/sendEmail.js";

const forgotPassword = async (email) => {

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const resetToken = user.generateResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    const resetUrl =
        `http://localhost:5173/reset-password/${resetToken}`;

    await sendEmail({
        to: user.email,
        subject: "Reset your Capnicon password",
        html: `
            <h2>Reset Password</h2>
            <p>Click the link below to reset your password:</p>
            <a href="${resetUrl}">
                ${resetUrl}
            </a>
        `,
    });

    return true;
};
//reset password
const resetPassword = async (token, password) => {

    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
        throw new ApiError(400, "Invalid or expired reset token");
    }

    user.password = password;

    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return true;
};

export default {
    forgotPassword,
    resetPassword,
};
