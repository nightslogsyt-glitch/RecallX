import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { topic, apiKey, model } = await req.json();

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    const finalApiKey = apiKey;
    if (!finalApiKey || finalApiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      console.error('API Error: OpenRouter API key is missing from client payload.');
      return NextResponse.json({ error: 'Please set your OpenRouter API Key in Settings.' }, { status: 500 });
    }

    const finalModel = model || "google/gemini-3.5-flash";

    const prompt = `You are an elite, highly rigorous IIT Graduate tutor. Your student has requested study notes on the topic: "${topic}".
Generate highly condensed, textbook-perfect, and exceptionally clear study notes.
Structure it with clear headings, bullet points, and highlight crucial keywords or formulas.
Do not include any pleasantries or conversational text. Just the pure, unadulterated notes.

Return ONLY a raw JSON object with a single key "notes" containing the complete study notes as a formatted string (you can use markdown formatting within the string). Do not wrap it in backticks or markdown outside the JSON.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${finalApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: finalModel,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API Error:", errorText);
      if (response.status === 429) {
        return NextResponse.json({ error: 'OpenRouter rate limit exceeded. Please wait and try again.' }, { status: 429 });
      }
      if (response.status === 401) {
        return NextResponse.json({ error: 'Invalid OpenRouter API Key. Check your settings.' }, { status: 401 });
      }
      return NextResponse.json({ error: 'Failed to fetch from OpenRouter API.' }, { status: 500 });
    }

    const data = await response.json();
    let jsonText = data.choices[0].message.content.trim();
    
    // Strip markdown wrappers if present
    if (jsonText.startsWith('```json')) jsonText = jsonText.replace(/^```json/, '');
    if (jsonText.startsWith('```')) jsonText = jsonText.replace(/^```/, '');
    if (jsonText.endsWith('```')) jsonText = jsonText.replace(/```$/, '');
    jsonText = jsonText.trim();

    let notesData;
    try {
      notesData = JSON.parse(jsonText);
      if (!notesData.notes) {
        throw new Error("Parsed data does not contain a 'notes' field.");
      }
    } catch (parseError) {
      console.error('JSON Parsing Error:', parseError);
      console.error('Failed JSON string:', jsonText);
      return NextResponse.json({ error: 'Failed to parse AI response. The AI returned invalid data.' }, { status: 500 });
    }

    return NextResponse.json({ notes: notesData.notes });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to generate notes due to an internal error.' }, { status: 500 });
  }
}
