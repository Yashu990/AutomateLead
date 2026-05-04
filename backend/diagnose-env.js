import dotenv from 'dotenv';
dotenv.config();

console.log("--- ENV DIAGNOSTIC ---");
console.log("PORT:", process.env.PORT);
console.log("OPENAI_API_KEY length:", process.env.OPENAI_API_KEY?.length || 0);
console.log("OPENAI_API_KEY start:", process.env.OPENAI_API_KEY?.substring(0, 7));
console.log("GEMINI_API_KEY length:", process.env.GEMINI_API_KEY?.length || 0);
console.log("GEMINI_API_KEY start:", process.env.GEMINI_API_KEY?.substring(0, 7));
console.log("----------------------");
