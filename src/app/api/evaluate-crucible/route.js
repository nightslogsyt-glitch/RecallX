import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { topic, answer, apiKey, model } = await req.json();

    if (!topic || !answer) {
      return NextResponse.json({ error: "Topic and answer are required." }, { status: 400 });
    }

    const finalApiKey = apiKey;
    if (!finalApiKey || finalApiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      return NextResponse.json({ error: 'Please set your OpenRouter API Key in Settings.' }, { status: 500 });
    }

    const finalModel = model || "google/gemini-3.5-flash";

    const systemPrompt = `You are a ruthless, elite IIT Graduate coaching a student for the 10th Class Board Exams. You expect absolute precision, depth, and keyword density.
The user is attempting to explain the concept: "${topic}".
Here is their explanation:
"${answer}"

Evaluate their explanation strictly against these 4 criteria:
1. Conceptual Clarity: Is the core principle understood? Explain in detail (minimum 3 lines). State clearly if they hit the essential keywords required for board exams to score full marks.
2. Missing Mechanisms & Keywords: What vital step, logic, or specific scientific keywords did they skip that would lose them marks? Be highly detailed.
3. Jargon Dependency vs Accuracy: Did they use vague words to hide a lack of understanding, or did they fail to use the mandatory technical terms?
4. Weak Understanding: Identify the exact concept they need to review. (Keep to 1-3 words)
5. Expected Concept: How an IIT Graduate would have answered this perfectly (minimum 3 lines, highly technical).

Return ONLY a raw JSON object with exactly these keys: "clarity", "missing", "jargon", "weakness", "expected". Do not include markdown formatting, backticks, or any other text.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${finalApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: finalModel,
        messages: [{ role: "user", content: systemPrompt }],
        response_format: { type: "json_object" },
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API Error:", errorText);
      return NextResponse.json({ error: "Failed to fetch from OpenRouter API." }, { status: 500 });
    }

    const data = await response.json();
    let evaluation;
    try {
      const content = data.choices[0].message.content.trim();
      // Remove backticks if the model ignores the instruction
      const cleanedContent = content.replace(/```json/g, '').replace(/```/g, '');
      evaluation = JSON.parse(cleanedContent);
    } catch (parseError) {
      console.error("Failed to parse JSON from AI:", data.choices[0].message.content);
      return NextResponse.json({ error: "AI returned invalid JSON." }, { status: 500 });
    }

    return NextResponse.json(evaluation);

  } catch (error) {
    console.error("API Route Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
