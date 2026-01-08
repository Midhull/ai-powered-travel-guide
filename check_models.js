import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

async function listModels() {
    const apiKey = process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        console.error("No API KEY found!");
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    try {
        console.log("Fetching available models...");
        // @ts-ignore
        const response = await genAI.getGenerativeModel({ model: "gemini-1.5-flash" }).apiKey; // Hack to just check connectivity, but actually we want listModels if exposed, or just try generating with a few known ones.

        // The SDK doesn't always expose listModels directly on the client instance in older versions, 
        // but let's try the direct fetch if the SDK supports it, or just iterate common names.

        const candidateModels = [
            "gemini-1.5-flash",
            "gemini-1.5-flash-001",
            "gemini-1.5-flash-002",
            "gemini-1.5-flash-8b",
            "gemini-1.5-pro",
            "gemini-1.5-pro-001",
            "gemini-1.5-pro-002",
            "gemini-2.0-flash-exp"
        ];

        for (const modelName of candidateModels) {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Hello?");
                console.log(`✅ ${modelName} is AVAILABLE and working.`);
            } catch (e) {
                console.log(`❌ ${modelName} failed: ${e.message.split('\n')[0]}`);
            }
        }

    } catch (error) {
        console.error("Error:", error);
    }
}

listModels();
