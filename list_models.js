import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

async function listModels() {
    const apiKey = process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        console.error("No API KEY found!");
        return;
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        // We use a dummy call to see what's what or try to fetch model list if SDK supports it
        // Since listing models is sometimes restricted, we'll try the most likely 'latest' names
        const commonNames = [
            "gemini-1.5-flash",
            "gemini-1.5-flash-latest",
            "gemini-1.5-pro",
            "gemini-2.0-flash-001",
            "gemini-1.0-pro"
        ];

        console.log("Deep Scanning model availability...");
        for (const name of commonNames) {
            try {
                const model = genAI.getGenerativeModel({ model: name });
                const result = await model.generateContent("test");
                if (result) console.log(`✅ ACCESS GRANTED: ${name}`);
            } catch (e) {
                console.log(`❌ NO ACCESS: ${name} (${e.message.substring(0, 30)}...)`);
            }
        }
    } catch (err) {
        console.error("Critical Scanner Error:", err);
    }
}

listModels();
