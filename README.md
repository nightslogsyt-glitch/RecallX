# RecallX

**Adaptive Pressure Learning System**

RecallX is an interactive, AI-driven educational tool designed to test your conceptual understanding through retrieval practice and adaptive pressure. Instead of relying on passive reading, RecallX dynamically generates strict, conceptually demanding questions to instantly expose weak reasoning.

## Features

- **Dynamic Quiz Generation:** Uses Google Gemini to dynamically construct custom quizzes on any requested topic.
- **Strict Evaluative Logic:** Answers aren't graded on loose similarity; the system demands precise conceptual keywords to pass.
- **Mistake Analysis Loop:** Upon failure, the system enforces a strict Review Mode, explicitly detailing your expected concept and the likely reason for failure.
- **Adaptive Personalities:** Modify the AI's generation behavior via Settings (e.g., *Friendly Teacher*, *Concept Trainer*, *Ruthless Examiner*).
- **Intense Difficulty Scaling:** Ranges from Easy to *Brain Destroyer*, drastically changing the reasoning pressure of the generated questions.
- **Session Continuity:** Your current test and inputs are securely saved to `sessionStorage` to prevent accidental progress loss.

## Screenshots

*(Placeholder for Screenshots)*
- UI Layout
- Review Mode
- Settings Page

## Tech Stack

- **Frontend Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS v4 (with custom Dark Mode variants)
- **AI Integration:** Google GenAI SDK (`@google/genai`), Gemini 2.5 Flash
- **State Management:** React local state, `sessionStorage`, `localStorage`

## Future Plans

- AI-generated questions
- Adaptive difficulty
- Mistake memory system
- Spaced repetition
- Timed pressure mode

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/recallx.git
   cd recallx
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment:**
   Create a `.env.local` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```

5. **Start Learning:**
   Open [http://localhost:3000](http://localhost:3000) and enter a concept.
