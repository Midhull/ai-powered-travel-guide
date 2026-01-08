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
    // Default to gemini-flash-lite-latest which is confirmed working and within quota.
    // gemini-2.0-flash and others are currently hitting 429 limits.
    const modelName = options.modelName || "gemini-flash-lite-latest";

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
    const model = genAI.getGenerativeModel(modelParams);

    // Configure generation config
    const generationConfig: any = {};
    if (options.jsonMode) {
        // Only enforce JSON MIME type if search is NOT active, or if we trust the model to handle both.
        // Google Search responses sometimes include non-JSON citation metadata which breaks the MIME strictness.
        // For safety, let's keep it but be aware. 
        // ACTUALLY: For Flash, JSON mode + Tools can be flaky if citations are included.
        // Safer to disable strict JSON mode if search is active.
        if (!options.useSearch) {
            generationConfig.responseMimeType = "application/json";
        }
    }

    return { model, generationConfig };
};

export function cleanAndParseJSON(text: string): any {
    try {
        // 1. Try to find markdown JSON block
        const jsonBlock = text.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonBlock) {
            return JSON.parse(jsonBlock[1]);
        }

        // 2. Try to find just the JSON object/array
        // Matches from first { to last } OR first [ to last ]
        const objectMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
        if (objectMatch) {
            return JSON.parse(objectMatch[0]);
        }

        // 3. Fallback: Parse as is (might be pure JSON or fail)
        return JSON.parse(text);
    } catch (e) {
        // 4. Last resort cleanup: remove common markdown artifacts if not caught above
        const cleaned = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
        return JSON.parse(cleaned);
    }
}

// Helper for simple text generation
export const generateText = async (prompt: string | (string | object)[], options: any = {}) => {
    try {
        const { model, generationConfig } = await getGeminiModel(options);

        // Ensure accurate Part[] type (string is not a valid Part)
        const params: any = Array.isArray(prompt)
            ? prompt.map(p => (typeof p === "string" ? { text: p } : p))
            : [{ text: prompt as string }];

        const result = await model.generateContent({
            contents: [{ role: "user", parts: params }],
            generationConfig
        });

        if (!result || !result.response) {
            throw new Error("No response from Gemini");
        }

        return result.response.text();
    } catch (error: any) {
        console.error("Gemini Gen Error:", error);
        throw error;
    }
}
