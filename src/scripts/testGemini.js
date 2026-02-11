import { GoogleGenerativeAI } from '@google/generative-ai';

// The key currently in use
const API_KEY = 'AIzaSyCUWu4wKUvdVoDcOpPP23wG6zRZZn0g08E';

const genAI = new GoogleGenerativeAI(API_KEY);

async function listModels() {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        // There is no direct listModels on the instance in some versions, 
        // but let's try the model.
        // Actually the SDK doesn't expose listModels easily on the client side instance usually?
        // Wait, typically it's not on the SDK for client-side use.
        // But let's try a simple generation to isolate the error.

        console.log("Attempting generation with gemini-1.5-flash...");
        const result = await model.generateContent("Hello");
        console.log("Success:", result.response.text());
    } catch (error) {
        console.error("Error details:", error.message);
        if (error.response) {
            console.error("Response:", error.response);
        }
    }
}

listModels();
