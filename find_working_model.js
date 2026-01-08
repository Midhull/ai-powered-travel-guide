import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

async function findWorkingModel() {
    const apiKey = process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        console.error("No API KEY found!");
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const candidates = [
        "gemini-2.0-flash-lite-preview-02-05",  // Often most permissive
        "gemini-2.0-flash-lite",                // Stable lite
        "gemini-flash-lite-latest",             // Alias
        "gemini-2.0-flash-001",                 // Specific version might have different bucket
        "gemini-exp-1206",                      // Experimental sometimes has finding
        "gemini-2.0-flash-exp",                 // Worth a retry
    ];

    console.log("Testing models for 429/404 status...");

    for (const modelName of candidates) {
        try {
            console.log(`Testing ${modelName}...`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Test.");
            const text = result.response.text();
            console.log(`✅ SUCCESS: ${modelName} works! Output: ${text.substring(0, 20)}...`);
            return; // Found one!
        } catch (e) {
            let msg = e.message || String(e);
            if (msg.includes("429")) {
                console.log(`❌ ${modelName}: Quota Exceeded (429)`);
            } else if (msg.includes("404")) {
                console.log(`❌ ${modelName}: Not Found (404)`);
            } else {
                console.log(`❌ ${modelName}: Error - ${msg.substring(0, 100)}`);
            }
        }
    }
}

findWorkingModel();
