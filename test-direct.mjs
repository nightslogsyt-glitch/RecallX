import { GoogleGenAI } from '@google/genai';
import * as fs from 'fs';

// simple .env parser
const env = fs.readFileSync('.env.local', 'utf8')
  .split('\n')
  .filter(line => line.includes('='))
  .reduce((acc, line) => {
    const [key, val] = line.split('=');
    acc[key.trim()] = val.trim();
    return acc;
  }, {});

async function test() {
  try {
    const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    console.log("Sending request to Gemini...");
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "Test prompt"
    });
    console.log("Success! Response:", response.text.substring(0, 50));
  } catch (error) {
    console.error("RATE LIMIT EXACT ERROR:", error.message);
  }
}
test();
