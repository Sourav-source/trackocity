import catchAsync from "../../utils/catchAsync";
import http from "./http";

const apiKey = import.meta.env.VITE_OPEN_AI_SECRET_KEY;
const assistantId = import.meta.env.VITE_OPENAI_ASSISTANT_ID;
const directAssistantId = import.meta.env.VITE_OPENAI_ASSISTANT_ID_ACCOUNT_LEVEL;

export const chatRequest = catchAsync(async (values) => {
    // console.log('values ::', values)
    try {
        const response = await http.post(`/chatbot/website`, values);
        if (response.status === 200) {
            return response.data;
        }
    } catch (error) {
        console.log(error)
        // throw error;
    }
});




export const chatRequest2 = catchAsync(async (values) => {
    // console.log('values ::', values)
    try {
        const response = await http.post(`/chatbot/adperformance`, values);
        if (response.status === 200) {
            return response.data;
        }
    } catch (error) {
        console.log(error)
        // throw error;
        return { error: error }
    }
});


// =========================
// assistantApis
// =========================

export const createThread = async () => {
    const response = await fetch("https://api.openai.com/v1/threads", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
            "OpenAI-Beta": "assistants=v2", // Required header for Assistants API
        },
        body: JSON.stringify({}), // No body needed
    });

    if (!response.ok) {
        throw new Error(`Failed to create thread: ${response.status}`);
    }

    const data = await response.json();
    return data.id; // Returns thread ID
};



export const sendMessageToThread = async (threadId, userMessage) => {
    const response = await fetch(
        `https://api.openai.com/v1/threads/${threadId}/messages`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
                "OpenAI-Beta": "assistants=v2",
            },
            body: JSON.stringify({
                role: "user",
                content: userMessage,
            }),
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to send message: ${response.status}`);
    }

    const data = await response.json();
    return data.id; // Returns message ID
};



export const runAssistant = async (threadId) => {
    const assistantIdToUse = localStorage.getItem("directToGpt") === "true" ? directAssistantId : assistantId;
    const response = await fetch(
        `https://api.openai.com/v1/threads/${threadId}/runs`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
                "OpenAI-Beta": "assistants=v2",
            },
            body: JSON.stringify({
                assistant_id: assistantIdToUse, // Replace with your assistant ID
            }),
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to run assistant: ${response.status}`);
    }

    const data = await response.json();
    return data.id; // Returns the run ID
};



export const fetchRunResult = async (threadId, runId) => {
    let status = "in_progress";

    while (status === "in_progress" || status === "queued") {
        await new Promise((resolve) => setTimeout(resolve, 3000)); // Wait 3 sec

        const response = await fetch(
            `https://api.openai.com/v1/threads/${threadId}/runs/${runId}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${apiKey}`,
                    "OpenAI-Beta": "assistants=v2",
                },
            }
        );

        if (!response.ok) {
            throw new Error(`Failed to fetch run result: ${response.status}`);
        }

        const data = await response.json();
        status = data.status;

        if (status === "completed") {
            // ✅ Run is completed, now fetch messages from thread
            return fetchMessagesFromThread(threadId);
        }
    }

    throw new Error("Assistant did not complete processing.");
};







export const fetchMessagesFromThread = async (threadId) => {
    const response = await fetch(
        `https://api.openai.com/v1/threads/${threadId}/messages`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
                "OpenAI-Beta": "assistants=v2",
            },
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to fetch messages: ${response.status}`);
    }

    const data = await response.json();
    // console.log("Assistant Messages:", data);
    return data;
};


const getAssistenceReply = async (threadId, fullMessage) => {
    // Step 1: Send message to existing/new thread
    await sendMessageToThread(threadId, fullMessage);

    // Step 2: Run assistant
    const runId = await runAssistant(threadId);
    const assistantMessages = await fetchRunResult(threadId, runId); // Wait for response

    // Extract the assistant's response
    const assistantResponse = assistantMessages.data[0].content[0].text.value;

    return assistantResponse
}


export const getAssistenceResponse = async (message, is_sequential, firstResponse, sendQuestion) => {
    // Check for existing thread
    let threadId = localStorage.getItem("chatThreadId");

    if (!threadId) {
        threadId = await createThread();
        if (!threadId) throw new Error("Thread creation failed.");
        localStorage.setItem("chatThreadId", threadId);
    }

    // Modify message based on whether it's the first or follow-up question
    let fullMessage
    // localStorage.getItem("isFirstQuestion") === "true"
    //   ?
    if (is_sequential && !sendQuestion || sendQuestion?.length === 0) {
        fullMessage = `${message} Please answer based on the previous data. If there is no data or data is not relevant, then answer accordingly. `;
    } else {
        fullMessage = `${message} Please answer based on the below data. If there is no data or data is not relevant, then answer accordingly. Data = ${firstResponse}.`;
    }

    let assistantResponse = await getAssistenceReply(threadId, fullMessage)

    if (assistantResponse === "{}") {
        const getCorrectReplyMsg = "In your previous response, you returned an empty object. Please provide the correct response in the expected format"
        assistantResponse = getAssistenceReply(threadId, getCorrectReplyMsg)
    }
    return assistantResponse

}
