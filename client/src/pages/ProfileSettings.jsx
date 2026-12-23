
import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import authService from "../services/auth.service";

const ProfileSettings = () => {
    const { user, fetchCurrentUser, logout } = useAuth();

    const fileInputRef = useRef(null);

    const [name, setName] = useState(user?.name || "");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const [preview, setPreview] = useState(user?.avatar || "");
    const [selectedFile, setSelectedFile] = useState(null);

    const [savingProfile, setSavingProfile] = useState(false);
    const [savingAvatar, setSavingAvatar] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const clearMessages = () => {
        setMessage("");
        setError("");
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        clearMessages();

        try {
            setSavingProfile(true);

            await authService.updateProfile({ name });

            await fetchCurrentUser();

            setMessage("Profile updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not update profile."
            );
        } finally {
            setSavingProfile(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select an image file.");
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("Image must be smaller than 10 MB.");
            return;
        }

        clearMessages();

        setSelectedFile(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleAvatarUpload = async () => {
        if (!selectedFile) return;

        clearMessages();

        try {
            setSavingAvatar(true);

            await authService.uploadAvatar(selectedFile);

            await fetchCurrentUser();

            setSelectedFile(null);
            setMessage("Profile picture updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not upload profile picture."
            );
        } finally {
            setSavingAvatar(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        clearMessages();

        if (newPassword.length < 6) {
            setError("New password must contain at least 6 characters.");
            return;
        }

        try {
            setSavingPassword(true);

            await authService.changePassword({
                currentPassword,
                newPassword,
            });

            setMessage("Password changed. Please log in again.");

            setCurrentPassword("");
            setNewPassword("");

            await logout();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not change password."
            );
        } finally {
            setSavingPassword(false);
        }
    };

    if (!user) {
        return (
            <div className="p-8 text-center text-gray-400">
                Loading profile...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0b0d14] px-4 py-10 text-white">
            <div className="mx-auto max-w-3xl">

                <div className="mb-8">
                    <p className="mb-2 text-sm text-violet-400">
                        ACCOUNT
                    </p>

                    <h1 className="text-3xl font-bold">
                        Profile & Settings
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Manage your personal information and account security.
                    </p>
                </div>

                {message && (
                    <div className="mb-5 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* PROFILE */}

                <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6">

                    <h2 className="mb-6 text-xl font-semibold">
                        Personal information
                    </h2>

                    <div className="mb-7 flex flex-wrap items-center gap-5">

                        <img
                            src={
                                preview ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "User")}&background=312e81&color=fff`
                            }
                            alt="Profile"
                            className="h-24 w-24 rounded-full border border-white/20 object-cover"
                        />

                        <div>
                            <h3 className="font-medium">
                                Profile picture
                            </h3>

                            <p className="mt-1 text-sm text-gray-400">
                                JPG, PNG or other image formats. Max 10 MB.
                            </p>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />

                            <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
                                >
                                    Choose image
                                </button>

                                {selectedFile && (
                                    <button
                                        type="button"
                                        onClick={handleAvatarUpload}
                                        disabled={savingAvatar}
                                        className="rounded-lg bg-violet-600 px-4 py-2 text-sm hover:bg-violet-500 disabled:opacity-50"
                                    >
                                        {savingAvatar ? "Uploading..." : "Save avatar"}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleProfileUpdate}>

                        <label className="mb-2 block text-sm text-gray-300">
                            Full name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            minLength={2}
                            maxLength={50}
                            required
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 outline-none focus:border-violet-500"
                        />

                        <label className="mb-2 mt-5 block text-sm text-gray-300">
                            Email address
                        </label>

                        <input
                            type="email"
                            value={user.email || ""}
                            disabled
                            className="w-full cursor-not-allowed rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-gray-500"
                        />

                        <p className="mt-2 text-xs text-gray-500">
                            Email address cannot currently be changed.
                        </p>

                        <button
                            type="submit"
                            disabled={savingProfile}
                            className="mt-6 rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium hover:bg-violet-500 disabled:opacity-50"
                        >
                            {savingProfile ? "Saving..." : "Save changes"}
                        </button>

                    </form>
                </section>

                {/* ACCOUNT INFORMATION */}

                <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6">

                    <h2 className="mb-5 text-xl font-semibold">
                        Account information
                    </h2>

                    <div className="space-y-4 text-sm">

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400">
                                Authentication provider
                            </span>

                            <span className="capitalize">
                                {user.provider || "local"}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400">
                                Email verification
                            </span>

                            <span className={user.isVerified ? "text-green-400" : "text-yellow-400"}>
                                {user.isVerified ? "Verified" : "Not verified"}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-gray-400">
                                Account created
                            </span>

                            <span>
                                {user.createdAt
                                    ? new Date(user.createdAt).toLocaleDateString()
                                    : "Unavailable"}
                            </span>
                        </div>

                    </div>
                </section>

                {/* PASSWORD */}

                {user.provider !== "google" && (
                    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">

                        <h2 className="mb-2 text-xl font-semibold">
                            Change password
                        </h2>

                        <p className="mb-6 text-sm text-gray-400">
                            Choose a strong password to keep your account secure.
                        </p>

                        <form onSubmit={handlePasswordChange}>

                            <label className="mb-2 block text-sm text-gray-300">
                                Current password
                            </label>

                            <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required
                                autoComplete="current-password"
                                className="mb-5 w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 outline-none focus:border-violet-500"
                            />

                            <label className="mb-2 block text-sm text-gray-300">
                                New password
                            </label>

                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 outline-none focus:border-violet-500"
                            />

                            <button
                                type="submit"
                                disabled={savingPassword}
                                className="mt-6 rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium hover:bg-violet-500 disabled:opacity-50"
                            >
                                {savingPassword ? "Updating..." : "Update password"}
                            </button>

                        </form>
                    </section>
                )}

            </div>
        </div>
    );
};

export default ProfileSettings;