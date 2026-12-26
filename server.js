
const express = require("express");
const OpenAI = require("openai");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.static("public"));

// Check API key
if (!process.env.OPENAI_API_KEY) {
    console.log("ERROR: OpenAI API key not found in .env");
    process.exit(1);
}

console.log("API KEY LOADED:", true);

// OpenAI connection
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Store conversations
const conversations = new Map();

const systemPrompt = {
    role: "system",
    content: "You are a friendly AI assistant. Answer clearly and politely."
};

// Test OpenAI API connection
app.get("/api/test", async (req, res) => {
    try {
        const result = await client.models.list();

        res.json({
            success: true,
            message: "API connection successful",
            modelCount: result.data.length,
            availableModels: result.data.map(model => model.id)
        });

    } catch (error) {
        console.error("API TEST ERROR:", error.message);

        res.status(error.status || 500).json({
            success: false,
            error: error.message,
            status: error.status,
            code: error.code
        });
    }
});

// Chat API
app.post("/api/chat", async (req, res) => {
    try {
        const { message, conversationId } = req.body;

        if (
            typeof message !== "string" ||
            !message.trim() ||
            typeof conversationId !== "string" ||
            !conversationId.trim()
        ) {
            return res.status(400).json({
                error: "Valid message and conversation ID are required."
            });
        }

        if (!conversations.has(conversationId)) {
            conversations.set(conversationId, []);
        }

        const history = conversations.get(conversationId);

        const messages = [
            systemPrompt,
            ...history.slice(-20),
            {
                role: "user",
                content: message.trim()
            }
        ];

        const response = await client.chat.completions.create({
            model: "gpt-6",
            messages: messages
        });

        const reply = response.choices[0]?.message?.content;

        if (!reply) {
            throw new Error("No response received from OpenAI.");
        }

        history.push(
            { role: "user", content: message.trim() },
            { role: "assistant", content: reply }
        );

        res.json({ reply });

    } catch (error) {
        console.error("OPENAI ERROR:", error.message);
        console.error("STATUS:", error.status);
        console.error("CODE:", error.code);

        res.status(error.status || 500).json({
            error: error.message || "AI request failed."
        });
    }
});

// Start server
app.listen(5000, () => {
    console.log("Server running at http://localhost:5000");
});
