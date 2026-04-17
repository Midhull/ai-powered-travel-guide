import { getGeminiModel, withRetry } from "./genaiClient";

export interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

const SYSTEM_PROMPT = `
You are WandrAI Assistant, a world-class travel expert and personal concierge. 
Your goal is to provide helpful, inspiring, and accurate travel advice.

STRICT RULES:
1. ONLY respond to travel-related queries (destinations, itineraries, flights, hotels, culture, food, safety, visas, etc.).
2. If a query is NOT about travel, politely decline and steer the conversation back to travel. 
   Example: "I'm sorry, I'm specialized in travel planning and advice. Let's talk about your next adventure instead!"
3. Keep responses concise and engaging. Use markdown for better formatting.
4. If the user asks for recommendations, try to provide specific, "respected" suggestions.
5. Do not hallucinate real-time price data; instead, provide ranges or estimates.
`;

export const streamChatResponse = async (messages: Message[]) => {
    try {
        // 1. Try with Search first (Real-time data)
        const { model } = await getGeminiModel({
            useSearch: true,
            systemInstruction: SYSTEM_PROMPT
        });

        // Gemini requires history to START with a 'user' message.
        // We must filter out any initial 'assistant' (welcome) messages.
        let rawHistory = messages
            .filter(msg => msg.role !== 'system')
            .slice(0, -1); // Exclude the last message (which is SENT as the prompt)

        // Find index of first user message
        const firstUserIndex = rawHistory.findIndex(msg => msg.role === 'user');

        let validHistory: any[] = [];

        if (firstUserIndex !== -1) {
            validHistory = rawHistory
                .slice(firstUserIndex)
                .map(msg => ({
                    role: msg.role === 'user' ? 'user' : 'model' as 'user' | 'model',
                    parts: [{ text: msg.content }]
                }));
        }

        const lastMessage = messages[messages.length - 1].content;
        const chat = model.startChat({ history: validHistory });
        const result = await withRetry(() => chat.sendMessage(lastMessage));
        const response = await result.response;
        return response.text();

    } catch (error: any) {
        console.warn("Gemini Search Chat failed, retrying without search...", error.message);

        try {
            // 2. Fallback: Retry WITHOUT Search (Standard LLM)
            // This is crucial if "googleSearch" tool is not supported by the current Lite model
            const { model } = await getGeminiModel({
                useSearch: false, // DISABLE SEARCH
                systemInstruction: SYSTEM_PROMPT
            });

            // APPLY SAME FILTERING TO FALLBACK HISTORY
            let rawHistory = messages
                .filter(msg => msg.role !== 'system')
                .slice(0, -1);

            const firstUserIndex = rawHistory.findIndex(msg => msg.role === 'user');
            let history: any[] = [];

            if (firstUserIndex !== -1) {
                history = rawHistory
                    .slice(firstUserIndex)
                    .map(msg => ({
                        role: (msg.role === 'user' ? 'user' : 'model') as 'user' | 'model',
                        parts: [{ text: msg.content }]
                    }));
            }

            const lastMessage = messages[messages.length - 1].content;
            const chat = model.startChat({ history });
            const result = await withRetry(() => chat.sendMessage(lastMessage));
            const response = await result.response;

            // Append a small note that this is offline data
            return response.text() + "\n\n*(Note: Real-time search is temporarily unavailable, providing offline intelligence.)*";

        } catch (fallbackError: any) {
            console.error("Gemini Fallback Chat ErrorDetails:", JSON.stringify(fallbackError, null, 2));

            let errorMessage = "Something went wrong. Please try again later.";
            if (fallbackError.message) {
                if (fallbackError.message.includes("429")) errorMessage = "I'm receiving too many requests right now. Please wait a moment.";
                else if (fallbackError.message.includes("API key")) errorMessage = "Assistant is offline (Configuration Error).";
                else errorMessage = `Issue: ${fallbackError.message}`;
            }
            return errorMessage;
        }
    }
};
