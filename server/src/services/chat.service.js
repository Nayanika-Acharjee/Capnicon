

import mongoose from "mongoose";

import Chat from "../models/Chat.js";
import Workspace from "../models/Workspace.js";
import ApiError from "../utils/ApiError.js";
import geminiService from "./gemini.service.js";
import documentService from "./document.service.js";


const ensureWorkspaceOwner = async (
    workspaceId,
    userId
) => {
    if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
        throw new ApiError(
            400,
            "Invalid workspace ID"
        );
    }

    const workspace = await Workspace.findOne({
        _id: workspaceId,
        owner: userId,
        isArchived: false,
    });

    if (!workspace) {
        throw new ApiError(
            404,
            "Workspace not found"
        );
    }

    return workspace;
};


const createChat = async ({
    workspaceId,
    userId,
    title = "New conversation",
}) => {
    await ensureWorkspaceOwner(
        workspaceId,
        userId
    );

    const chat = await Chat.create({
        workspace: workspaceId,
        user: userId,
        title: title.trim() || "New conversation",
        messages: [],
    });

    return chat;
};


const getChats = async ({
    workspaceId,
    userId,
}) => {
    await ensureWorkspaceOwner(
        workspaceId,
        userId
    );

    return Chat.find({
        workspace: workspaceId,
        user: userId,
    })
        .sort({ updatedAt: -1 })
        .select(
            "_id workspace user title createdAt updatedAt messages"
        );
};


const getChatById = async ({
    chatId,
    userId,
}) => {
    if (!mongoose.Types.ObjectId.isValid(chatId)) {
        throw new ApiError(
            400,
            "Invalid chat ID"
        );
    }

    const chat = await Chat.findOne({
        _id: chatId,
        user: userId,
    });

    if (!chat) {
        throw new ApiError(
            404,
            "Chat not found"
        );
    }

    return chat;
};


const deleteChat = async ({
    chatId,
    userId,
}) => {
    const chat = await Chat.findOneAndDelete({
        _id: chatId,
        user: userId,
    });

    if (!chat) {
        throw new ApiError(
            404,
            "Chat not found"
        );
    }

    return true;
};


const createTitle = (message) => {
    const cleaned = message
        .replace(/\s+/g, " ")
        .trim();

    if (!cleaned) {
        return "New conversation";
    }

    if (cleaned.length <= 50) {
        return cleaned;
    }

    return `${cleaned.slice(0, 47)}...`;
};


// Retrieve relevant text from the attached document.
const getDocumentContext = async ({
    chat,
    userId,
    documentId,
    query,
}) => {
    if (!documentId) {
        return "";
    }

    return documentService.getDocumentContext({
        documentId,
        userId,
        workspaceId: chat.workspace,
        query,
    });
};


const sendMessage = async ({
    chatId,
    userId,
    message,
    documentId = null,
}) => {
    if (!message || !message.trim()) {
        throw new ApiError(
            400,
            "Message cannot be empty"
        );
    }

    const chat = await getChatById({
        chatId,
        userId,
    });

    const userMessage = {
        role: "user",
        content: message.trim(),
    };

    const previousMessages = chat.messages.map(
        (item) => ({
            role: item.role,
            content: item.content,
        })
    );


    // Retrieve relevant document text if a document is attached.
    const workspaceContext = await getDocumentContext({
        chat,
        userId,
        documentId,
        query: message.trim(),
    });


    // Send the retrieved document context to Gemini.
    const assistantResponse =
        await geminiService.generateResponse({
            messages: previousMessages,
            latestMessage: message.trim(),
            workspaceContext,
        });


    if (!assistantResponse) {
        throw new ApiError(
            502,
            "Gemini returned an empty response"
        );
    }

    if (chat.messages.length === 0) {
        chat.title = createTitle(message);
    }

    chat.messages.push(userMessage);

    chat.messages.push({
        role: "model",
        content: assistantResponse,
    });

    await chat.save();

    return {
        chat,
        message: assistantResponse,
    };
};


export default {
    ensureWorkspaceOwner,
    createChat,
    getChats,
    getChatById,
    deleteChat,
    sendMessage,
    createTitle,
    getDocumentContext,
};
