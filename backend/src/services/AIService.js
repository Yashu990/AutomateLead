import OpenAI from 'openai';
import { GoogleGenerativeAI } from "@google/generative-ai";
import logger from '../utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

class AIService {
  constructor() {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (openaiKey) {
      this.openai = new OpenAI({ apiKey: openaiKey });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      this.genAI = new GoogleGenerativeAI(geminiKey);
      this.geminiModel = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }
    
    this.model = process.env.OPENAI_MODEL || "gpt-3.5-turbo";
  }

  async callOpenAI(prompt, isJson = false) {
    // Try OpenAI First
    if (this.openai) {
      try {
        const response = await this.openai.chat.completions.create({
          model: this.model,
          messages: [{ role: 'user', content: prompt + (isJson ? " Respond ONLY with a valid JSON object." : "") }],
        });

        const content = response.choices[0].message.content;
        return this.processResponse(content, isJson);
      } catch (error) {
        logger.error(`OpenAI Error: ${error.message}. Switching to Fallback...`);
      }
    }

    // Fallback to Gemini
    if (this.genAI) {
      try {
        logger.info('Using Gemini Fallback...');
        const result = await this.geminiModel.generateContent(prompt + (isJson ? " Respond ONLY with a valid JSON object." : ""));
        const response = await result.response;
        const content = response.text();
        return this.processResponse(content, isJson);
      } catch (geminiError) {
        logger.error(`Gemini Error: ${geminiError.message}`);
        throw geminiError;
      }
    }

    throw new Error('No AI Service Available (OpenAI/Gemini keys missing or failed)');
  }

  processResponse(content, isJson) {
    if (isJson) {
      // Find the first { and last } to extract JSON if there's surrounding text
      const firstBrace = content.indexOf('{');
      const lastBrace = content.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1) {
        content = content.substring(firstBrace, lastBrace + 1);
      }
      
      // Basic clean up for markdown
      content = content.replace(/```json|```/g, '').trim();
      try {
        return JSON.parse(content);
      } catch (e) {
        logger.error('JSON Parse Error in AI response:', content);
        throw e;
      }
    }
    return content;
  }

  async enhanceLead(leadData) {
    const prompt = `Enhance this lead description: ${JSON.stringify(leadData)}`;
    return this.callOpenAI(prompt);
  }

  async analyzeLead(leadData) {
    const prompt = `Analyze this lead quality and return JSON: {"score": 0-100}. Lead: ${JSON.stringify(leadData)}. Respond in JSON.`;
    return this.callOpenAI(prompt, true);
  }

  async suggestVendors(leadData, vendorsList) {
    const prompt = `Rank these vendors for this lead. Return JSON array. Lead: ${JSON.stringify(leadData)}. Vendors: ${JSON.stringify(vendorsList)}. Respond in JSON.`;
    return this.callOpenAI(prompt, true);
  }

  async parseMessage(message) {
    const prompt = `Parse this WhatsApp message into JSON: {"service": "string", "location": "string", "urgency": "string", "description": "string", "is_lead": boolean}. Message: "${message}". Respond in JSON.`;
    return this.callOpenAI(prompt, true);
  }

  /**
   * Extract legal name from PAN/Aadhaar document image
   * @param {string} base64Image Base64 encoded image data
   */
  async extractNameFromDocument(base64Image) {
    try {
      logger.info('Analyzing KYC document with GPT-4o Vision...');
      const response = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              { 
                type: "text", 
                text: "Extract the full LEGAL NAME of the person from this PAN card or Aadhaar card. Respond ONLY with a JSON object: {\"name\": \"EXTRACTED_NAME\"}. If you cannot find a name, return {\"name\": null}." 
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        response_format: { type: "json_object" }
      });

      const content = JSON.parse(response.choices[0].message.content);
      logger.info(`OCR Result: ${content.name}`);
      return content.name;
    } catch (error) {
      logger.error('OCR Extraction Error:', error.message);
      return null;
    }
  }

  async testConnection() {
    try {
      await this.openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: 'hi' }],
        max_tokens: 5
      });
      logger.info('✅ OpenAI connection successful');
      return true;
    } catch (error) {
      logger.error('❌ OpenAI connection failed:', error.message);
      return false;
    }
  }
}

export default new AIService();
