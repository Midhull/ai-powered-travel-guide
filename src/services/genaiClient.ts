import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from "@google/generative-ai";

let genAIInstance: GoogleGenerativeAI | null = null;

export const getGenAI = (): GoogleGenerativeAI => {
    if (!genAIInstance) {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("VITE_GEMINI_API_KEY is missing");
        }
        genAIInstance = new GoogleGenerativeAI(apiKey);
    }
    return genAIInstance;
};

export const getGeminiModel = async (options: {
    useSearch?: boolean;
    jsonMode?: boolean;
    modelName?: string;
    systemInstruction?: string;
} = {}) => {
    const genAI = getGenAI();
    // Default to the ultra-fast gemini-2.0-flash model.
    const modelName = options.modelName || import.meta.env.VITE_GEMINI_MODEL || "gemini-2.0-flash";

    const modelParams: any = {
        model: modelName,
        safetySettings: [
            {
                category: HarmCategory.HARM_CATEGORY_HARASSMENT,
                threshold: HarmBlockThreshold.BLOCK_NONE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                threshold: HarmBlockThreshold.BLOCK_NONE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
                threshold: HarmBlockThreshold.BLOCK_NONE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
                threshold: HarmBlockThreshold.BLOCK_NONE,
            },
        ],
    };

    if (options.systemInstruction) {
        modelParams.systemInstruction = options.systemInstruction;
    }

    // Configure tools (Search Grounding)
    if (options.useSearch) {
        // The SDK property for search grounding is 'googleSearch'
        modelParams.tools = [{ googleSearch: {} }];
    }

    // Get the model instance
    let model = genAI.getGenerativeModel(modelParams);

    // Fallback logic for high demand or quota issues (Refined fallback chain)
    const wrapWithFallback = (originalFn: Function) => {
        return async (...args: any[]) => {
            const fallbackChain = [
                "gemini-2.5-flash", 
                "gemini-2.0-flash", 
                "gemini-1.5-pro-latest"
            ];
            
            let currentIndex = fallbackChain.indexOf(modelName);
            if (currentIndex === -1) currentIndex = 0;

            let lastError: any;
            
            for (let i = currentIndex; i < fallbackChain.length; i++) {
                const currentModelToTry = fallbackChain[i];
                try {
                    if (i === currentIndex) {
                        return await originalFn(...args);
                    } else {
                        console.warn(`Model ${fallbackChain[i-1]} failed, falling back to ${currentModelToTry}...`);
                        const fallbackModel = genAI.getGenerativeModel({ ...modelParams, model: currentModelToTry });
                        // Note: Gemini SDK methods return similar response structures
                        return await fallbackModel.generateContent(args[0]);
                    }
                } catch (error: any) {
                    lastError = error;
                    const isRetryable = error.message?.includes("503") || 
                                       error.message?.includes("high demand") ||
                                       error.message?.includes("429") ||
                                       error.message?.includes("quota") ||
                                       error.message?.includes("Model is too busy");
                    
                    if (!isRetryable || i === fallbackChain.length - 1) {
                        throw error;
                    }
                    // Continue to next model in the chain
                }
            }
            throw lastError;
        };
    };

    model.generateContent = wrapWithFallback(model.generateContent.bind(model)) as any;
    
    const originalStartChat = model.startChat.bind(model);
    model.startChat = (options?: any) => {
        const chat = originalStartChat(options);
        chat.sendMessage = wrapWithFallback(chat.sendMessage.bind(chat)) as any;
        return chat;
    };

    // Configure generation config
    const generationConfig: any = {
        temperature: options.useSearch ? 0.2 : 0.7, // Lower temperature for search grounding
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
    };
    
    if (options.jsonMode && !options.useSearch) {
        generationConfig.responseMimeType = "application/json";
    }

    return { model, generationConfig };
};

export function cleanAndParseJSON(text: string): any {
    // 1. Pre-cleanup: remove common AI artifacts like citations [1], [2] 
    // that sometimes appear at the end of even formatted responses.
    const preCleaned = text.replace(/\[\d+\]/g, "").trim();

    try {
        // 2. Try to find markdown JSON block (Most reliable)
        const jsonBlock = preCleaned.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonBlock) {
            try {
                return JSON.parse(jsonBlock[1]);
            } catch (innerError) {
                // If the block itself has issues (like trailing commas), proceed to step 3
                console.warn("Found JSON block but failed to parse directly:", innerError);
            }
        }

        // 3. Try to find the first '{' to the last '}' (Greedy but effective for single objects)
        const objectMatch = preCleaned.match(/\{[\s\S]*\}/);
        if (objectMatch) {
            try {
                return JSON.parse(objectMatch[0]);
            } catch (e) {}
        }

        // 4. Try to find the first '[' to the last ']' (For array responses)
        const arrayMatch = preCleaned.match(/\[[\s\S]*\]/);
        if (arrayMatch) {
            try {
                return JSON.parse(arrayMatch[0]);
            } catch (e) {}
        }

        // 5. Final attempt: Manual stripping and parsing
        const cleaned = preCleaned
            .replace(/```json\s*/g, "")
            .replace(/```\s*/g, "")
            .trim();
        return JSON.parse(cleaned);
    } catch (e) {
        console.error("All JSON parsing strategies failed for text:", text.substring(0, 100) + "...");
        throw e;
    }
}

/**
 * Helper to wrap Gemini calls in a retry loop with exponential backoff.
 * Primarily handles 429 (Resource Exhausted) errors which are common in Free tier.
 */
export async function withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    initialDelay: number = 1000
): Promise<T> {
    let lastError: any;
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await operation();
        } catch (error: any) {
            lastError = error;
            const errorMsg = error.message || String(error);
            const isRateLimit = errorMsg.includes("429") || errorMsg.toLowerCase().includes("quota exceeded");
            
            if (isRateLimit && i < maxRetries - 1) {
                // Use a 5s delay for 429 errors to clear the stall quickly
                const delay = 5000; 
                console.warn(`Gemini 429 Rate Limit hit. Retrying in 5 seconds... (Attempt ${i + 1}/${maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
            }
            throw error;
        }
    }
    throw lastError;
}

// Helper for simple text generation
export const generateText = async (prompt: string | (string | object)[], options: any = {}) => {
    try {
        const { model, generationConfig } = await getGeminiModel(options);

        // Ensure accurate Part[] type (string is not a valid Part)
        const params: any = Array.isArray(prompt)
            ? prompt.map(p => (typeof p === "string" ? { text: p } : p))
            : [{ text: prompt as string }];

        const result = await withRetry(() => model.generateContent({
            contents: [{ role: "user", parts: params }],
            generationConfig
        }));

        if (!result || !result.response) {
            throw new Error("No response from Gemini");
        }

        const response = result.response;
        
        // Handle Safety Blocks
        if (response.candidates?.[0]?.finishReason === "SAFETY") {
            throw new Error("Gemini blocked the response due to safety filters. Try adjusting your query.");
        }

        const text = response.text();
        if (!text) {
            throw new Error("Gemini returned an empty response. This may be due to safety filters or model limitations.");
        }

        return text;
    } catch (error: any) {
        console.error("Gemini Gen Error:", error);
        throw error;
    }
}
