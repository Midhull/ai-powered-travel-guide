import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

async function listModels() {
    const apiKey = process.env.VITE_GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(apiKey);
    
    const tryModels = ["gemini-1.5-flash-latest", "gemini-1.5-pro-latest", "gemini-1.5-flash"];
    for (const m of tryModels) {
        try {
            const model = genAI.getGenerativeModel({ model: m });
            const res = await model.generateContent("test");
            console.log(`Working: ${m}`);
        } catch (e) {
            console.log(`Failed ${m}: ${e.message.split('\n')[0]}`);
        }
    }
}
listModels();
