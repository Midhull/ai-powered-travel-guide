import dotenv from "dotenv";

dotenv.config();

async function listModelsRaw() {
    const apiKey = process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        console.error("No API KEY found!");
        return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Error ${response.status}: ${response.statusText}`);
            const text = await response.text();
            console.error(text);
            return;
        }
        const data = await response.json();
        console.log("---- AVAILABLE MODELS ----");
        data.models.forEach(m => {
            console.log(`ID: ${m.name.replace('models/', '')}`);
            console.log(`   Description: ${m.description}`);
            console.log(`   Methods: ${m.supportedGenerationMethods.join(', ')}`);
            console.log("--------------------------");
        });

    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

listModelsRaw();
