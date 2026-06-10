import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function test() {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = "Test prompt";
    console.log("Sending request...");
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });
    console.log("Response text type:", typeof response.text);
    console.log("Response text:", response.text);
  } catch (error) {
    console.error("Error occurred:", error);
  }
}
test();
