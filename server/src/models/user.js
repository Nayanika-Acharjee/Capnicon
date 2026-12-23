import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },

    avatar: {
      type: String,
      default: "",
    },

    provider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
   
    refreshToken: {
    type: String,
    default: "",
},
resetPasswordToken: String,
resetPasswordExpires: Date,

verifyEmailToken: {
    type: String,
},

verifyEmailExpires: {
    type: Date,
},
  },
  {
    timestamps: true,
  }
);
//changed 
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 10);
});
//authentication
userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};
//reset password
userSchema.methods.generateResetPasswordToken = function () {

    const resetToken = crypto.randomBytes(32).toString("hex");

    this.resetPasswordToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    this.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes

    return resetToken;
};
//access token
userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            name: this.name,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
        }
    );
};
//reset token
userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
        }
    );
};
//email verification
userSchema.methods.generateEmailVerificationToken = function () {

    const verificationToken = crypto
        .randomBytes(32)
        .toString("hex");

    this.verifyEmailToken = crypto
        .createHash("sha256")
        .update(verificationToken)
        .digest("hex");

    this.verifyEmailExpires =
        Date.now() + 24 * 60 * 60 * 1000; // 24 hours

    return verificationToken;
};

const User = mongoose.model("User", userSchema);

export default User;