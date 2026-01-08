import { getGeminiModel, cleanAndParseJSON } from "./genaiClient";

export interface PackingItem {
    id: string;
    name: string;
    category: string;
    packed: boolean;
}

export const getPackingList = async (destination: string, days: number): Promise<PackingItem[]> => {
    // Search is useful for checking current weather forecast for packing
    const { model, generationConfig } = await getGeminiModel({ useSearch: true, jsonMode: true });

    const prompt = `Generate a comprehensive packing list for a ${days}-day trip to "${destination}".
    The list should be categorized into categories like Clothing, Electronics, Toiletries, Documents, etc.
    Return the data as a JSON object with an "items" key containing an array of objects:
    {
      "items": [
        { "name": "Item Name", "category": "Category" }
      ]
    }
    
    Ensure the items are specific to the typical weather and activities in ${destination} for a ${days}-day duration.
    CHECK CURRENT WEATHER FORECAST if possible to refine the list.`;

    try {
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig
        });
        const response = await result.response;
        const content = response.text() || "{}";
        const parsed = cleanAndParseJSON(content);
        const list = parsed.items || [];

        return list.map((item: any, index: number) => ({
            id: `ai-${index}-${Date.now()}`,
            name: item.name,
            category: item.category,
            packed: false
        }));
    } catch (error: any) {
        console.error("Packing Intelligence Debug:", error);
        throw new Error(error?.message || "Internal Intelligence Link Error");
    }
};


