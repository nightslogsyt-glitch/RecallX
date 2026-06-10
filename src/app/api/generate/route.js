import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { topic, difficulty = "medium", personality = "concept", questionCount = 5, apiKey, model } = await req.json();

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    const finalApiKey = apiKey;
    if (!finalApiKey || finalApiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      console.error('API Error: OpenRouter API key is missing from client payload.');
      return NextResponse.json({ error: 'Please set your OpenRouter API Key in Settings.' }, { status: 500 });
    }

    const finalModel = model || "google/gemini-3.5-flash";

    // Modulate Personality
    let toneInstruction = "Act like a strict 10th board examiner who prioritizes conceptual precision and punishes weak reasoning.";
    if (personality === "friendly") {
      toneInstruction = "Act like a supportive teacher, creating challenging but accessible questions that guide understanding.";
    } else if (personality === "concept") {
      toneInstruction = "Focus heavily on exposing deep conceptual misunderstandings rather than asking for definitions.";
    } else if (personality === "pressure") {
      toneInstruction = "Act like a ruthless, rapid-fire interrogator creating extremely high-stakes, confusing pressure questions.";
    }

    // Modulate Difficulty
    let difficultyInstruction = "Make the questions reasonably challenging but solvable.";
    if (difficulty === "easy") {
      difficultyInstruction = "Make the questions fundamentally basic to test core understanding.";
    } else if (difficulty === "hard") {
      difficultyInstruction = "Make the questions exceptionally difficult, combining multiple concepts to trap the student.";
    } else if (difficulty === "brain destroyer") {
      difficultyInstruction = "Generate extremely difficult pressure-style conceptual questions designed to expose weak understanding instantly. Maximize tricky reasoning and reduce pure memorization.";
    }

    const prompt = `You are a ruthless, elite IIT Graduate coaching a student for 10th Class Board Exams. Your goal is to generate ${questionCount} intense, high-pressure questions on the topic: "${topic}".
The difficulty should be: ${difficulty}. ${difficultyInstruction}
The personality of the exam should be: ${personality}. ${toneInstruction}

For each question, provide:
1. "q": The question text. Make it challenging and application-based if possible.
2. "keywords": An array of 2 to 4 mandatory scientific or specific keywords that must be present in a correct answer.
3. "expected": A highly detailed, rigorous, textbook-perfect explanation of the correct answer (minimum 3 lines), written in the precise, keyword-dense style expected by IIT graduates and board examiners.
4. "failureReason": A ruthless, 1-sentence explanation of what concept the student likely misunderstands if they get this wrong.
5. "conceptTag": A 1-3 word tag of the specific sub-concept tested.

Return ONLY a raw JSON object with a single key "questions" containing an array of objects. Do not wrap it in any backticks or markdown.

Example format:
{
  "questions": [
    {
      "q": "Why is ATP considered the universal energy currency?",
      "expected": "ATP acts as the primary energy carrier because its triphosphate tail contains high-energy phosphoanhydride bonds. Hydrolysis of the terminal phosphate group releases a highly exergonic 7.3 kcal/mol of energy, instantly available for cellular work.",
      "failureReason": "Failing to mention phosphate bonds.",
      "keywords": ["phosphate", "bond", "energy", "store"],
      "conceptTag": "Cellular Energy"
    }
  ]
}`;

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
    
    // Log the RAW response before parsing
    console.log("--- RAW AI RESPONSE ---");
    console.log(jsonText);
    console.log("---------------------------");

    // Strip markdown wrappers
    if (jsonText.startsWith('```json')) jsonText = jsonText.replace(/^```json/, '');
    if (jsonText.startsWith('```')) jsonText = jsonText.replace(/^```/, '');
    if (jsonText.endsWith('```')) jsonText = jsonText.replace(/```$/, '');
    jsonText = jsonText.trim();

    let questions;
    try {
      const parsedData = JSON.parse(jsonText);
      questions = parsedData.questions || [];
      
      if (!Array.isArray(questions)) {
        throw new Error("Parsed data does not contain a 'questions' array.");
      }
    } catch (parseError) {
      console.error('JSON Parsing Error:', parseError);
      console.error('Failed JSON string:', jsonText);
      return NextResponse.json({ error: 'Failed to parse AI response. The AI returned invalid data.' }, { status: 500 });
    }

    return NextResponse.json({ questions });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to generate quiz due to an internal error.' }, { status: 500 });
  }
}

