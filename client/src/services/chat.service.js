
import api from "./api";

// Get AI chats from backend
const getChats = async (workspaceId) => {
    const response = await api.get(
        `/chats/workspace/${workspaceId}`
    );

    return response.data;
};

// Old localStorage function - kept for now
const createChat = (workspaceId) => {
    const chats = [];

    const newChat = {
        id: crypto.randomUUID(),
        title: "New conversation",
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    const updatedChats = [
        newChat,
        ...chats,
    ];

    localStorage.setItem(
        `capnicon_chats_${workspaceId}`,
        JSON.stringify(updatedChats)
    );

    return newChat;
};

// Old localStorage function - kept for now
const saveChats = (workspaceId, chats) => {
    localStorage.setItem(
        `capnicon_chats_${workspaceId}`,
        JSON.stringify(chats)
    );
};

// Get one AI chat
const getChatById = async (chatId) => {
    const response = await api.get(
        `/chats/${chatId}`
    );

    return response.data;
};

// Send message to Gemini without streaming
const sendMessage = async (chatId, message) => {
    const response = await api.post(
        `/chats/${chatId}/messages`,
        {
            message,
        }
    );

    return response.data;
};

// Stream Gemini response using Server-Sent Events
const streamMessage = async (
    chatId,
    message,
    onChunk,
    documentId = null
) => {
    const response = await fetch(
        `http://localhost:5000/api/v1/chats/${chatId}/messages/stream`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "Accept": "text/event-stream",
            },
            body: JSON.stringify({
                message,
                documentId,
            }),
        }
    );

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(
            errorData.message ||
            `Streaming request failed (${response.status})`
        );
    }

    if (!response.body) {
        throw new Error(
            "Your browser does not support response streaming."
        );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let completed = false;

    const processEvent = (eventText) => {
        const dataLines = eventText
            .split(/\r?\n/)
            .filter((line) => line.startsWith("data:"));

        if (!dataLines.length) return;

        const data = dataLines
            .map((line) => line.slice(5).trimStart())
            .join("\n");

        let event;

        try {
            event = JSON.parse(data);
        } catch (error) {
            console.error("Invalid SSE event:", data);
            throw new Error(
                "The server sent an invalid streaming response."
            );
        }

        if (event.type === "chunk") {
            if (typeof event.text === "string" && event.text) {
                onChunk(event.text);
            }
            return;
        }

        if (event.type === "error") {
            throw new Error(
                event.message || "Gemini failed to generate a response."
            );
        }

        if (event.type === "done") {
            completed = true;
        }
    };

    try {
        while (true) {
            const { value, done } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, {
                stream: true,
            });

            // Support both LF and CRLF event separators.
            const events = buffer.split(/\r?\n\r?\n/);

            buffer = events.pop() || "";

            for (const eventText of events) {
                processEvent(eventText);
            }
        }

        buffer += decoder.decode();

        if (buffer.trim()) {
            processEvent(buffer);
        }

        if (!completed) {
            throw new Error(
                "Gemini streaming ended without a completion event."
            );
        }

    } catch (error) {
        await reader.cancel().catch(() => {});
        throw error;

    } finally {
        reader.releaseLock();
    }
};

// Create AI chat in backend
const createBackendChat = async (workspaceId) => {
    const response = await api.post(
        "/chats",
        {
            workspaceId,
            title: "New conversation",
        }
    );

    return response.data;
};

export default {
    getChats,
    createChat,
    saveChats,
    getChatById,
    sendMessage,
    streamMessage,
    createBackendChat,
};