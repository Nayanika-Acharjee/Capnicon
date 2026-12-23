import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import errorHandler from "./middlewares/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import workspaceRoutes from "./routes/workspace.routes.js";
import passport from "./config/passport.js";
import workspaceMemberRoutes from "./routes/workspaceMember.routes.js";
import projectRouter from "./routes/project.routes.js";
import listRouter from "./routes/list.routes.js";
import taskRouter from "./routes/task.routes.js";
import commentRouter from "./routes/comment.routes.js";
import attachmentRouter from "./routes/attachment.routes.js";
import activityLogRouter from "./routes/activityLog.routes.js";
import notificationRouter from "./routes/notification.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import groupChatRoutes from "./routes/groupChat.routes.js";
import documentRoutes from "./routes/document.routes.js";
const app = express();

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    })
);

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(passport.initialize());

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/workspaces", workspaceRoutes);
  
app.use(
    "/api/v1/workspace-members",
    workspaceMemberRoutes
);
app.use(
    "/api/v1/projects",
    projectRouter
);
app.use(
    "/api/v1/lists",
    listRouter
);
app.use(
    "/api/v1/tasks",
    taskRouter
);
app.use(
    "/api/v1/comments",
    commentRouter
);
app.use(
    "/api/v1/attachments",
    attachmentRouter
);
app.use(
    "/api/v1/activity-logs",
    activityLogRouter
);
app.use(
    "/api/v1/notifications",
    notificationRouter
);
app.use(
    "/api/v1/dashboard",
    dashboardRouter
);


app.use(
    "/api/v1/chats",
    chatRoutes
);
app.use(
    "/api/v1/group-chats",
    groupChatRoutes
);
app.use(
    "/api/v1/documents",
    documentRoutes
);
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "🚀 Capnicon API Running",
    });
});

export default app;

app.use(errorHandler);    