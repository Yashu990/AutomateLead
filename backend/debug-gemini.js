import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config();

async function listModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // There isn't a direct listModels in the SDK easily shown in docs without extra auth usually
    // but we can try to hit a known good one
    console.log("Checking API Key...");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Test");
    console.log("Success!");
  } catch (err) {
    console.error("Error Details:", err);
  }
}

listModels();
