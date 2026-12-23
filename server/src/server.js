
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";

// Load environment variables BEFORE importing app and services.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../.env"),
});

// Import application modules only after loading .env.
const { default: app } = await import("./app.js");
const { default: connectDB } = await import("./config/db.js");
const { initializeSocket } = await import("./socket.js");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        const httpServer = createServer(app);

        initializeSocket(httpServer);

        httpServer.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log("⚡ Socket.IO is ready");
            console.log(
                `🤖 Gemini API key configured: ${
                    Boolean(process.env.GEMINI_API_KEY) ? "Yes" : "No"
                }`
            );
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();