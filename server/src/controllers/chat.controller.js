

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import chatService from "../services/chat.service.js";
import geminiService from "../services/gemini.service.js";

const createChat = asyncHandler(async (req, res) => {
    const { workspaceId } = req.body;

    if (!workspaceId) {
        throw new ApiError(400, "Workspace ID is required");
    }

    const chat = await chatService.createChat({
        workspaceId,
        userId: req.user._id,
    });

    return res.status(201).json(
        new ApiResponse(201, "Chat created successfully", chat)
    );
});

const getChats = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;

    const chats = await chatService.getChats({
        workspaceId,
        userId: req.user._id,
    });

    return res.status(200).json(
        new ApiResponse(200, "Chats fetched successfully", chats)
    );
});

const getChatById = asyncHandler(async (req, res) => {
    const { chatId } = req.params;

    const chat = await chatService.getChatById({
        chatId,
        userId: req.user._id,
    });

    return res.status(200).json(
        new ApiResponse(200, "Chat fetched successfully", chat)
    );
});

const deleteChat = asyncHandler(async (req, res) => {
    const { chatId } = req.params;

    await chatService.deleteChat({
        chatId,
        userId: req.user._id,
    });

    return res.status(200).json(
        new ApiResponse(200, "Chat deleted successfully", null)
    );
});

// Normal AI response
const sendMessage = asyncHandler(async (req, res) => {
    const { chatId } = req.params;
    const { message, documentId = null } = req.body;

    if (!message || !message.trim()) {
        throw new ApiError(400, "Message cannot be empty");
    }

    const result = await chatService.sendMessage({
        chatId,
        userId: req.user._id,
        message,
        documentId,
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            "Message generated successfully",
            {
                chat: result.chat,
                message: result.message,
            }
        )
    );
});

// Streaming AI response using Server-Sent Events
const streamMessage = asyncHandler(async (req, res) => {
    const { chatId } = req.params;
    const { message, documentId = null } = req.body;

    if (!message || !message.trim()) {
        throw new ApiError(400, "Message cannot be empty");
    }

    const chat = await chatService.getChatById({
        chatId,
        userId: req.user._id,
    });

    const previousMessages = chat.messages.map((item) => ({
        role: item.role,
        content: item.content,
    }));

    res.status(200);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    if (typeof res.flushHeaders === "function") {
        res.flushHeaders();
    }

    let assistantMessage = "";

    try {
        // Retrieve relevant document context if a PDF is attached.
        const workspaceContext = await chatService.getDocumentContext({
            chat,
            userId: req.user._id,
            documentId,
            query: message.trim(),
        });

        // Generate response using Groq streaming.
        const stream = await geminiService.generateResponseStream({
            messages: previousMessages,
            latestMessage: message.trim(),
            workspaceContext,
        });

        // Read Groq's OpenAI-compatible streaming chunks.
        for await (const chunk of stream) {

            // Groq format:
            // chunk.choices[0].delta.content
            //
            // Gemini format is retained as a fallback.
            const text =
                chunk.choices?.[0]?.delta?.content ??
                chunk.text ??
                "";

            if (typeof text !== "string" || !text) {
                continue;
            }

            assistantMessage += text;

            res.write(
                `data: ${JSON.stringify({
                    type: "chunk",
                    text,
                })}\n\n`
            );
        }

        if (!assistantMessage.trim()) {
            throw new Error(
                "Groq returned an empty response. Check the model and API response."
            );
        }

        // Generate chat title for the first conversation.
        if (chat.messages.length === 0) {
            chat.title = chatService.createTitle(message);
        }

        // Save user message.
        chat.messages.push({
            role: "user",
            content: message.trim(),
        });

        // Save assistant response.
        chat.messages.push({
            role: "model",
            content: assistantMessage,
        });

        await chat.save();

        // Notify frontend that streaming is complete.
        res.write(
            `data: ${JSON.stringify({
                type: "done",
                chatId: chat._id,
                title: chat.title,
            })}\n\n`
        );

        res.end();

    } catch (error) {
        console.error("AI streaming error:", error);

        if (!res.writableEnded) {
            res.write(
                `data: ${JSON.stringify({
                    type: "error",
                    message:
                        error.message ||
                        "Failed to generate AI response",
                })}\n\n`
            );

            res.end();
        }
    }
});

export {
    createChat,
    getChats,
    getChatById,
    deleteChat,
    sendMessage,
    streamMessage,
};
