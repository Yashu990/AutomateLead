import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config();

async function testGemini() {
  console.log("Key Length:", process.env.GEMINI_API_KEY?.length);
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });
    const result = await model.generateContent("Hello");
    console.log("Response:", result.response.text());
    console.log("✅ SUCCESS");
  } catch (err) {
    console.error("❌ FAILED:", err.message);
  }
}

testGemini();
