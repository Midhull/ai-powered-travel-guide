import { getGeminiModel, cleanAndParseJSON } from "./genaiClient";

export interface LandmarkIntel {
    name: string;
    location: string;
    period: string;
    history: string;
    architectural_facts: string[];
    visitor_tips: string[];
}

export const analyzeLandmark = async (imageBuffer: string): Promise<LandmarkIntel> => {
    // Vision with search might be powerful for identifying location
    const { model, generationConfig } = await getGeminiModel({ useSearch: true });

    try {
        // Sanitize base64 string
        const base64Data = imageBuffer.split(",")[1] || imageBuffer;

        const prompt = `Identify the landmark in this image and provide the following details in JSON format:
        {
          "name": "Full name of the landmark",
          "location": "City, Country",
          "period": "Construction period or era",
          "history": "A compelling 2-3 sentence historical summary",
          "architectural_facts": ["3 unique or secret architectural facts"],
          "visitor_tips": ["3 practical tips for visiting this specific site"]
        }
        
        If you cannot identify a specific landmark, provide a general analysis of the architectural style and suggest what it might be.`;

        const imagePart = {
            inlineData: {
                data: base64Data,
                mimeType: "image/jpeg"
            }
        };

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }, imagePart] }],
            generationConfig
        });
        const response = await result.response;
        const content = response.text() || "{}";

        return cleanAndParseJSON(content) as LandmarkIntel;
    } catch (error) {
        console.error("Vision Intelligence Error:", error);
        const errorMessage = error instanceof Error ? error.message : "Failed to process visual intelligence.";
        throw new Error(errorMessage);
    }
};
