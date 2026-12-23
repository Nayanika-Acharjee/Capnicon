
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import User from "./models/User.js";
import groupChatService from "./services/groupChat.service.js";

let io;

const initializeSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL,
            credentials: true,
        },
    });

    io.engine.use(cookieParser());

    io.use(async (socket, next) => {
        try {
            const token = socket.request.cookies?.accessToken;

            if (!token) {
                return next(new Error("Unauthorized: access token missing"));
            }

            const decoded = jwt.verify(
                token,
                process.env.ACCESS_TOKEN_SECRET
            );

            const user = await User.findById(decoded._id)
                .select("-password -refreshToken");

            if (!user) {
                return next(new Error("Unauthorized: user not found"));
            }

            socket.user = user;
            next();

        } catch (error) {
            next(new Error("Unauthorized: invalid or expired access token"));
        }
    });

    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.user._id}`);

        socket.on("group:join", async (workspaceId, callback) => {
            try {
                await groupChatService.getGroup(
                    workspaceId,
                    socket.user._id
                );

                socket.join(`workspace:${workspaceId}`);

                if (typeof callback === "function") {
                    callback({ success: true });
                }

            } catch (error) {
                if (typeof callback === "function") {
                    callback({
                        success: false,
                        message: error.message || "Unable to join group chat",
                    });
                }
            }
        });

        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.user._id}`);
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO has not been initialized");
    }

    return io;
};

export { initializeSocket, getIO };
