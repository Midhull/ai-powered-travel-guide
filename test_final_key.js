import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

async function check() {
    const apiKey = process.env.VITE_GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(apiKey);
    const models = ["gemini-1.5-flash", "gemini-2.0-flash", "gemini-2.5-flash"];
    for (const m of models) {
        try {
            const model = genAI.getGenerativeModel({ model: m });
            await model.generateContent("test");
            console.log(`✅ ${m} is WORKING`);
        } catch (e) {
            console.log(`❌ ${m} FAILED: ${e.message.split('\n')[0]}`);
        }
    }
}
check();
