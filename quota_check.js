import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

async function check() {
    const apiKey = process.env.VITE_GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    try {
        console.log("Attempting ultra-simple request...");
        const result = await model.generateContent("Hi");
        console.log("✅ SUCCESS! The key has quota.");
        console.log("Response:", result.response.text());
    } catch (e) {
        console.log("❌ FAILED!");
        console.log("Error Code:", e.message.includes("429") ? "429 (QUOTA EXCEEDED)" : 
                                  e.message.includes("503") ? "503 (MODEL OVERLOADED)" : 
                                  e.message);
    }
}
check();
