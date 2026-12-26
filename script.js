
const chatBox = document.getElementById("chat-box");
const messageInput = document.getElementById("message");

const conversationId = crypto.randomUUID();

function addMessage(text, className) {
    const div = document.createElement("div");
    div.className = className;
    div.textContent = text;

    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
    const message = messageInput.value.trim();

    if (!message) return;

    addMessage("You: " + message, "user");
    messageInput.value = "";

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message,
                conversationId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Request failed");
        }

        addMessage("Bot: " + data.reply, "bot");

    } catch (error) {
        console.error("Chat Error:", error);
        addMessage("Error: " + error.message, "bot");
    }
}

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        sendMessage();
    }
});
