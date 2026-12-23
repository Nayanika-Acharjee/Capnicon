
import Groq from "groq-sdk";

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
    console.warn(
        "⚠️ GROQ_API_KEY is not configured. AI chat will not work."
    );
}

const groq = new Groq({
    apiKey,
});

const MODEL =
    process.env.GROQ_MODEL || "openai/gpt-oss-20b";

const SYSTEM_INSTRUCTION = `
You are Capnicon AI, the intelligent workspace assistant inside Capnicon.

Your job is to help users think, plan, build, research, debug, and manage work.

Behavior:
- Be helpful, clear, and concise.
- Give direct answers instead of unnecessary introductions.
- Use Markdown when it improves readability.
- For coding questions, provide practical code and explain important parts.
- For planning questions, provide structured steps.
- If the user asks a follow-up question, use the previous conversation context.
- Never claim that you performed an action that you did not perform.
- Never invent workspace information.
- Workspace-specific information will be provided separately when available.
- If workspace context is missing, say that you do not currently have that information.
`;

const normalizeHistory = (messages = []) => {
    return messages
        .filter(
            (message) =>
                message &&
                ["user", "model", "assistant"].includes(message.role) &&
                typeof message.content === "string" &&
                message.content.trim()
        )
        .map((message) => ({
            role:
                message.role === "model"
                    ? "assistant"
                    : message.role,
            content: message.content,
        }));
};

const buildMessages = (
    messages,
    latestMessage,
    workspaceContext = ""
) => {
    const systemInstruction = workspaceContext
        ? `${SYSTEM_INSTRUCTION}

CURRENT WORKSPACE CONTEXT:

${workspaceContext}
`
        : SYSTEM_INSTRUCTION;

    return [
        {
            role: "system",
            content: systemInstruction,
        },
        ...normalizeHistory(messages),
        {
            role: "user",
            content: latestMessage,
        },
    ];
};

// Normal AI response
const generateResponse = async ({
    messages,
    latestMessage,
    workspaceContext = "",
}) => {
    if (!apiKey) {
        throw new Error("GROQ_API_KEY is not configured");
    }

    if (!latestMessage || !latestMessage.trim()) {
        throw new Error("Latest message cannot be empty");
    }

    try {
        const completion =
            await groq.chat.completions.create({
                model: MODEL,

                messages: buildMessages(
                    messages,
                    latestMessage.trim(),
                    workspaceContext
                ),

                temperature: 0.7,

                max_completion_tokens: 4096,
            });

        const response =
            completion.choices?.[0]?.message?.content;

        if (typeof response !== "string" || !response.trim()) {
            throw new Error(
                "Groq returned an empty response"
            );
        }

        return response;

    } catch (error) {
        console.error("Groq generation error:", error);
        throw error;
    }
};

// Streaming AI response
const generateResponseStream = async ({
    messages,
    latestMessage,
    workspaceContext = "",
}) => {
    if (!apiKey) {
        throw new Error("GROQ_API_KEY is not configured");
    }

    if (!latestMessage || !latestMessage.trim()) {
        throw new Error("Latest message cannot be empty");
    }

    try {
        const stream =
            await groq.chat.completions.create({
                model: MODEL,

                messages: buildMessages(
                    messages,
                    latestMessage.trim(),
                    workspaceContext
                ),

                temperature: 0.7,

                max_completion_tokens: 4096,

                stream: true,
            });

        return stream;

    } catch (error) {
        console.error("Groq streaming initialization error:", error);
        throw error;
    }
};

export default {
    generateResponse,
    generateResponseStream,
};
