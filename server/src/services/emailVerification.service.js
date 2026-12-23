import crypto from "crypto";
import User from "../models/user.js";
import ApiError from "../utils/ApiError.js";
import sendEmail from "../utils/sendEmail.js";

const sendVerificationEmail = async (userId) => {

    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.isVerified) {
        throw new ApiError(400, "Email already verified");
    }

    const token =
        user.generateEmailVerificationToken();

    await user.save({
        validateBeforeSave: false,
    });

    const verifyUrl =
        `http://localhost:5173/verify-email/${token}`;

    await sendEmail({
        to: user.email,
        subject: "Verify your Capnicon account",
        html: `
            <h2>Welcome to Capnicon 🎉</h2>

            <p>Click below to verify your account.</p>

            <a href="${verifyUrl}">
                Verify Email
            </a>
        `,
    });

    return true;
};
//verify email (user implementation)
const verifyEmail = async (token) => {

    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await User.findOne({
        verifyEmailToken: hashedToken,
        verifyEmailExpires: {
            $gt: Date.now(),
        },
    });

    if (!user) {
        throw new ApiError(
            400,
            "Invalid or expired verification link"
        );
    }

    user.isVerified = true;

    user.verifyEmailToken = undefined;
    user.verifyEmailExpires = undefined;

    await user.save({
        validateBeforeSave: false,
    });

    return true;
};

export default {
    sendVerificationEmail,
    verifyEmail,
};
