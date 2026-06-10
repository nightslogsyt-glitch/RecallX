"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const router = useRouter();
  const [phase, setPhase] = useState("INPUT");
  const [topic, setTopic] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
  const [currentBank, setCurrentBank] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  
  const [answers, setAnswers] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [scoreDetails, setScoreDetails] = useState([]);

  // Crucible State
  const [crucibleAnswer, setCrucibleAnswer] = useState("");
  const [crucibleEvaluation, setCrucibleEvaluation] = useState(null);

  // Notebook & Session State (localStorage)
  const [notebook, setNotebook] = useState([]);
  const [quizSessions, setQuizSessions] = useState(0);
  const [crucibleSessions, setCrucibleSessions] = useState(0);

  // Settings State
  const [settings, setSettings] = useState({ difficulty: "medium", personality: "concept", theme: "dark", questionCount: 5, openRouterApiKey: "", openRouterModel: "google/gemini-3.5-flash" });
  const [mounted, setMounted] = useState(false);

  // On mount: restore state and settings
  useEffect(() => {
    const timer = setTimeout(() => {
    // Restore settings & global stats
    const savedSettings = localStorage.getItem("recallx_settings");
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
      } catch (e) {
        console.error("Failed to parse recallx_settings from localStorage. Clearing corrupted data.", e);
        localStorage.removeItem("recallx_settings");
      }
    }
    
    const savedStats = localStorage.getItem("recallx_stats");
    if (savedStats) {
      try {
        const parsed = JSON.parse(savedStats);
        setNotebook(parsed.notebook || []);
        setQuizSessions(parsed.quizSessions || 0);
        setCrucibleSessions(parsed.crucibleSessions || 0);
      } catch (e) {
        console.error("Failed to parse recallx_stats from localStorage. Clearing corrupted data.", e);
        localStorage.removeItem("recallx_stats");
      }
    }

    // Restore quiz state
    const savedState = sessionStorage.getItem("quiz_state");
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setPhase(parsed.phase || "INPUT");
        setTopic(parsed.topic || "");
        setCurrentBank(parsed.currentBank || []);
        setCurrentQuestion(parsed.currentQuestion || 0);
        setAnswers(parsed.answers || []);
        setScoreDetails(parsed.scoreDetails || []);
        if (parsed.crucibleAnswer) setCrucibleAnswer(parsed.crucibleAnswer);
        if (parsed.crucibleEvaluation) setCrucibleEvaluation(parsed.crucibleEvaluation);
        
        if (parsed.phase === "CRUCIBLE_RESULTS" && !parsed.crucibleEvaluation) {
          setPhase("INPUT");
        }
      } catch (e) {
        console.error("Failed to parse quiz_state from sessionStorage. Clearing corrupted data.", e);
        sessionStorage.removeItem("quiz_state");
      }
    }
    
    setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Save stats on change
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem("recallx_stats", JSON.stringify({
        notebook, quizSessions, crucibleSessions
      }));
    }, 500);
    return () => clearTimeout(timer);
  }, [notebook, quizSessions, crucibleSessions]);

  // Save quiz state on changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (phase !== "QUIZ_LOADING" && phase !== "CRUCIBLE_EVALUATING") {
        sessionStorage.setItem("quiz_state", JSON.stringify({
          phase, topic, currentBank, currentQuestion, answers, scoreDetails, crucibleAnswer, crucibleEvaluation
        }));
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [phase, topic, currentBank, currentQuestion, answers, scoreDetails, crucibleAnswer, crucibleEvaluation]);

  const validateTopic = () => {
    const cleanTopic = topic.trim();
    if (!cleanTopic) {
      setErrorMsg("Please enter a topic.");
      return null;
    }
    setErrorMsg("");
    return cleanTopic;
  };

  const handleGenerateQuiz = async (e) => {
    if (e) e.preventDefault();
    const cleanTopic = validateTopic();
    if (!cleanTopic) return;

    setPhase("QUIZ_LOADING");
    setErrorMsg("");
    setCurrentBank([]);

    const requestBody = JSON.stringify({ 
      topic: cleanTopic,
      difficulty: settings.difficulty,
      personality: settings.personality,
      questionCount: settings.questionCount,
      apiKey: settings.openRouterApiKey,
      model: settings.openRouterModel
    });

    try {
      const qRes = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: requestBody
      });

      const qData = await qRes.json();
      if (!qRes.ok) {
         setErrorMsg(qData.error || "Quiz generation failed.");
         setPhase("INPUT");
         return;
      }
      if (!qData.questions || !Array.isArray(qData.questions) || qData.questions.length !== settings.questionCount) {
         setErrorMsg(`Quiz generator failed. Expected ${settings.questionCount} questions.`);
         setPhase("INPUT");
         return;
      }
      setCurrentBank(qData.questions);
      setPhase("QUIZ");
    } catch (err) {
      setErrorMsg("Failed to generate quiz due to network error.");
      setPhase("INPUT");
    }
  };

  const handleCrucibleStart = (e) => {
    if (e) e.preventDefault();
    const cleanTopic = validateTopic();
    if (!cleanTopic) return;

    setCrucibleAnswer("");
    setCrucibleEvaluation(null);
    setPhase("CRUCIBLE");
  };

  const handleCrucibleSubmit = async () => {
    if (!crucibleAnswer.trim()) return;
    setPhase("CRUCIBLE_EVALUATING");
    
    try {
      const res = await fetch("/api/evaluate-crucible", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, answer: crucibleAnswer, apiKey: settings.openRouterApiKey, model: settings.openRouterModel })
      });

      if (!res.ok) {
        throw new Error("Failed to evaluate explanation");
      }

      const evaluation = await res.json();
      setCrucibleEvaluation(evaluation);
      setCrucibleSessions(prev => prev + 1);
      
      // Log to notebook
      const entry = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        type: 'CRUCIBLE',
        topic,
        question: `Explain ${topic}`,
        yourAnswer: crucibleAnswer,
        expected: evaluation.expected || "N/A",
        evaluation
      };
      setNotebook(prev => [entry, ...prev]);
      
      setPhase("CRUCIBLE_RESULTS");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to connect to the evaluation engine.");
      setPhase("CRUCIBLE");
    }
  };

  const handleNextQuestion = () => {
    const newAnswers = [...answers, currentAnswer];
    setAnswers(newAnswers);
    
    // Improved Keyword-Based Scoring Logic with Word Boundaries
    const currentQ = currentBank[currentQuestion];
    let points = 0;
    let matchedKeywords = 0;

    const keywords = Array.isArray(currentQ.keywords) ? currentQ.keywords : [];

    keywords.forEach(kw => {
      // Escape regex special characters in the keyword
      const escapedKw = kw.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
      // Use word boundaries \b and case-insensitive flag
      const regex = new RegExp(`\\b${escapedKw}\\b`, 'i');
      if (regex.test(currentAnswer)) matchedKeywords++;
    });

    if (matchedKeywords >= 2) {
      points = 1; // Full points
    } else if (matchedKeywords === 1) {
      points = 0.5; // Partial points
    }

    const newScoreDetails = [...scoreDetails, { points, ...currentQ }];
    setScoreDetails(newScoreDetails);
    
    if (points < 1) {
      const entry = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        type: 'QUIZ',
        topic,
        question: currentQ.q,
        yourAnswer: currentAnswer,
        expected: currentQ.expected,
        reason: currentQ.failureReason
      };
      setNotebook(prev => [entry, ...prev]);
    }
    
    setCurrentAnswer("");

    if (currentQuestion < currentBank.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setQuizSessions(prev => prev + 1);
      setPhase("EVALUATION");
    }
  };

  // Evaluation Calcs
  const totalPoints = scoreDetails.reduce((sum, item) => sum + item.points, 0);
  const percentage = currentBank.length > 0 ? Math.round((totalPoints / currentBank.length) * 100) : 0;
  
  const weakAreas = [...new Set(scoreDetails.filter(s => s.points < 1).map(s => s.conceptTag || "General Concept"))];

  let pressureFeedback = "";
  if (percentage < 50) {
    pressureFeedback = "You panic on application-based questions. Definitions are memorized but reasoning is weak.";
  } else if (percentage < 80) {
    pressureFeedback = "Moderate recall. You understand the surface, but your conceptual precision collapses under strict scrutiny.";
  } else {
    pressureFeedback = "Strong recall. Your fundamental principles are solid, but don't get complacent. Maintain precision.";
  }

  // Animation variants
  const phaseVariants = {
    initial: { opacity: 0, y: 15, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -15, filter: "blur(4px)" },
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } // Custom bezier from the Antigravity Kit
  };

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-transparent text-foreground p-8 flex flex-col font-sans">
      
      {/* App Header */}
      <header className="w-full flex justify-between items-center max-w-5xl mx-auto z-10">
        <motion.div 
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-center gap-6"
        >
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground drop-shadow-glow cursor-pointer" onClick={() => setPhase("INPUT")}>
            RecallX <span className="text-sm font-normal text-neutral-400 ml-2 hidden md:inline">Adaptive Pressure Learning</span>
          </h1>
          <div className="flex gap-4 items-center bg-glass-surface backdrop-blur-md border border-glass-border px-4 py-2 rounded-xl">
            <div className="flex flex-col">
              <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Quiz Reps</span>
              <span className="text-sm font-black text-white">{quizSessions}</span>
            </div>
            <div className="w-px h-6 bg-glass-border"></div>
            <div className="flex flex-col">
              <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Crucibles</span>
              <span className="text-sm font-black text-red-400">{crucibleSessions}</span>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="flex gap-3"
        >
          <button 
            onClick={() => setPhase("NOTEBOOK")} 
            className="text-[14px] font-bold tracking-[1px] border border-blue-900/50 bg-blue-900/20 hover:bg-blue-900/40 px-5 py-2.5 rounded-full text-blue-100 shadow-glow transition-all duration-300"
          >
            Mistake Log
          </button>
          <button 
            onClick={() => router.push("/notes")} 
            className="text-[14px] font-bold tracking-[1px] border border-green-900/50 bg-green-900/20 hover:bg-green-900/40 px-5 py-2.5 rounded-full text-green-100 shadow-glow transition-all duration-300 hidden md:block"
          >
            Notes
          </button>
          <button 
            onClick={() => router.push("/settings")} 
            className="text-[14px] font-bold tracking-[1px] border border-glass-border px-5 py-2.5 rounded-full bg-glass-surface hover:bg-white/5 backdrop-blur-md text-foreground transition-all duration-300 hidden md:block"
          >
            Settings
          </button>
        </motion.div>
      </header>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col w-full max-w-3xl mx-auto relative z-10 ${phase === "INPUT" ? "justify-center" : "pt-12"}`}>
        <AnimatePresence mode="wait">
        
        {phase === "INPUT" && (
          <motion.div key="input" {...phaseVariants} className="flex flex-col gap-6 w-full -mt-20">
            <div>
              <p className="text-lg text-neutral-400 leading-relaxed font-medium">Enter a concept. Choose your trial.</p>
            </div>
            <div className="flex flex-col gap-5">
              <input 
                type="text" 
                placeholder="e.g. Action Potentials, Photosynthesis, Thermodynamics" 
                className="border border-glass-border p-4 rounded-2xl w-full focus:outline-none focus:ring-2 focus:ring-white/20 bg-glass-surface backdrop-blur-xl text-foreground placeholder-neutral-500 shadow-glow transition-all"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
              {errorMsg && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="text-red-400 text-sm font-medium bg-red-900/20 p-4 border border-red-900/50 rounded-xl backdrop-blur-md">
                  {errorMsg}
                </motion.p>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <motion.button 
                  onClick={handleGenerateQuiz}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-glass-surface backdrop-blur-md border border-glass-border hover:bg-white/5 text-foreground p-4 rounded-2xl font-bold transition-all flex flex-col items-center justify-center gap-1"
                >
                  <span className="text-lg">Pressure Quiz</span>
                  <span className="text-xs text-neutral-400 font-medium">Fast adaptive testing.</span>
                </motion.button>
                
                <motion.button 
                  onClick={handleCrucibleStart}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative overflow-hidden bg-foreground text-background p-4 rounded-2xl font-bold shadow-glow-lg transition-all flex flex-col items-center justify-center gap-1"
                >
                  <span className="text-lg">Crucible Mode</span>
                  <span className="text-xs text-background/70 font-medium">Deep conceptual explanation.</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {phase === "QUIZ_LOADING" && (
          <motion.div key="quiz_loading" {...phaseVariants} className="flex flex-col items-center justify-center gap-8 py-24 bg-glass-surface backdrop-blur-xl rounded-3xl border border-glass-border shadow-glow-lg">
             <div className="relative">
               <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white z-10 relative"></div>
               <div className="absolute inset-0 rounded-full blur-xl bg-foreground/30 animate-pulse"></div>
             </div>
             <p className="text-xl font-bold text-foreground tracking-wide animate-pulse drop-shadow-md">Generating strict pressure questions...</p>
          </motion.div>
        )}

        {phase === "CRUCIBLE" && (
          <motion.div key="crucible" {...phaseVariants} className="flex flex-col gap-8 w-full">
            <div className="bg-glass-surface backdrop-blur-xl p-10 rounded-3xl border border-glass-border shadow-glow-lg relative overflow-hidden flex flex-col items-center">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
              
              <h2 className="text-3xl font-black text-foreground mb-8 text-center leading-tight">
                Explain <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-neutral-500 drop-shadow-glow">{topic || "the concept"}</span> in plain English.
              </h2>
              
              <textarea 
                className="w-full border border-glass-border p-6 rounded-2xl min-h-[250px] focus:outline-none focus:ring-2 focus:ring-white/30 resize-none bg-bg-base/40 backdrop-blur-md text-foreground placeholder-neutral-600 shadow-inner text-lg leading-relaxed"
                placeholder="Start typing your explanation from memory. Imagine you are teaching it to a beginner..."
                value={crucibleAnswer}
                onChange={(e) => setCrucibleAnswer(e.target.value)}
              />
              
              <div className="flex flex-col items-center mt-10 gap-3 w-full">
                <motion.button 
                  whileHover={crucibleAnswer.trim() ? { scale: 1.02 } : {}}
                  whileTap={crucibleAnswer.trim() ? { scale: 0.98 } : {}}
                  onClick={handleCrucibleSubmit}
                  disabled={!crucibleAnswer.trim()}
                  className="w-full max-w-sm bg-foreground text-background px-8 py-4 rounded-2xl font-black tracking-wide disabled:opacity-30 disabled:bg-foreground/20 shadow-glow-lg transition-all text-lg"
                >
                  Submit Explanation
                </motion.button>
                <p className="text-neutral-500 font-medium tracking-[0.2em] text-[11px] uppercase mt-2">The only way out is through.</p>
              </div>
            </div>
          </motion.div>
        )}

        {phase === "CRUCIBLE_EVALUATING" && (
          <motion.div key="crucible_evaluating" {...phaseVariants} className="flex flex-col items-center justify-center gap-8 py-24 bg-glass-surface backdrop-blur-xl rounded-3xl border border-glass-border shadow-glow-lg">
             <div className="relative">
               <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white z-10 relative"></div>
               <div className="absolute inset-0 rounded-full blur-xl bg-foreground/30 animate-pulse"></div>
             </div>
             <p className="text-xl font-bold text-foreground tracking-wide animate-pulse drop-shadow-md">Evaluating conceptual clarity...</p>
          </motion.div>
        )}

        {phase === "CRUCIBLE_RESULTS" && crucibleEvaluation && (
          <motion.div key="crucible_results" {...phaseVariants} className="flex flex-col gap-6 w-full">
            <h2 className="text-3xl font-black text-foreground drop-shadow-sm border-b border-glass-border pb-4">Crucible Evaluation</h2>
            
            <div className="grid grid-cols-1 gap-4">
              <div className="bg-glass-surface backdrop-blur-xl p-6 rounded-2xl border border-glass-border">
                <span className="text-xs uppercase font-bold text-neutral-400 tracking-widest block mb-2">Conceptual Clarity</span>
                <p className="text-foreground text-lg font-medium">{crucibleEvaluation.clarity}</p>
              </div>
              
              <div className="bg-glass-surface backdrop-blur-xl p-6 rounded-2xl border border-glass-border">
                <span className="text-xs uppercase font-bold text-red-400 tracking-widest block mb-2">Missing Mechanisms</span>
                <p className="text-red-200 text-base">{crucibleEvaluation.missing}</p>
              </div>

              <div className="bg-glass-surface backdrop-blur-xl p-6 rounded-2xl border border-glass-border">
                <span className="text-xs uppercase font-bold text-yellow-500 tracking-widest block mb-2">Jargon Dependency</span>
                <p className="text-yellow-200 text-base">{crucibleEvaluation.jargon}</p>
              </div>

              <div className="bg-glass-surface backdrop-blur-xl p-6 rounded-2xl border border-glass-border relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-red-600"></div>
                <span className="text-xs uppercase font-bold text-red-500 tracking-widest block mb-2">Weak Understanding</span>
                <p className="text-red-300 text-base font-bold">{crucibleEvaluation.weakness}</p>
              </div>
            </div>

            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setPhase("INPUT")}
              className="bg-foreground text-background px-6 py-4 rounded-xl font-bold shadow-glow transition-all w-full text-lg mt-4"
            >
              Return to Core
            </motion.button>
          </motion.div>
        )}

        {phase === "QUIZ" && (
          <motion.div key="quiz" {...phaseVariants} className="flex flex-col gap-8 w-full">
            <div className="flex justify-between items-center border-b border-glass-border pb-5">
              <h2 className="text-2xl font-bold text-foreground capitalize drop-shadow-sm">{topic}</h2>
              <span className="text-sm font-bold bg-foreground/10 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-neutral-300">
                Question {currentQuestion + 1} / {currentBank.length}
              </span>
            </div>
            <div className="bg-glass-surface backdrop-blur-xl p-8 rounded-3xl border border-glass-border shadow-glow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
              <p className="text-xl font-medium mb-8 leading-relaxed text-foreground drop-shadow-sm">
                {currentBank[currentQuestion].q}
              </p>
              <textarea 
                className="w-full border border-glass-border p-5 rounded-xl min-h-[160px] focus:outline-none focus:ring-2 focus:ring-white/20 resize-none bg-bg-base/20 backdrop-blur-md text-foreground placeholder-neutral-600 shadow-inner"
                placeholder="Type your answer here..."
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
              />
              <div className="flex justify-end mt-6">
                <motion.button 
                  whileHover={currentAnswer.trim() ? { scale: 1.02 } : {}}
                  whileTap={currentAnswer.trim() ? { scale: 0.98 } : {}}
                  onClick={handleNextQuestion}
                  disabled={!currentAnswer.trim()}
                  className="bg-foreground text-background px-8 py-3 rounded-xl font-bold disabled:opacity-30 disabled:bg-foreground/20 shadow-glow-lg transition-all"
                >
                  {currentQuestion === currentBank.length - 1 ? "Submit Exam" : "Next Question"}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {phase === "EVALUATION" && (
          <motion.div key="eval" {...phaseVariants} className="flex flex-col gap-8 w-full">
            <h2 className={`text-4xl font-black tracking-tight drop-shadow-lg ${percentage < 50 ? 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.3)]' : percentage < 80 ? 'text-yellow-500 shadow-glow-lg' : 'text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]'}`}>Session Terminated</h2>
            <div className={`bg-glass-surface backdrop-blur-xl border-l-4 ${percentage < 50 ? 'border-l-red-500' : percentage < 80 ? 'border-l-yellow-500' : 'border-l-green-400'} border border-glass-border p-8 rounded-3xl shadow-glow-lg`}>
              <h3 className={`text-2xl font-bold mb-3 ${percentage < 50 ? 'text-red-400' : percentage < 80 ? 'text-yellow-400' : 'text-green-400'}`}>Final Score: {percentage}%</h3>
              <p className={`font-medium mb-6 text-lg ${percentage < 50 ? 'text-red-300' : percentage < 80 ? 'text-yellow-300' : 'text-green-300'}`}>{pressureFeedback}</p>
              
              <div className={`pt-6 border-t ${percentage < 50 ? 'border-red-900/50' : percentage < 80 ? 'border-yellow-900/50' : 'border-green-900/50'}`}>
                <h4 className={`font-bold mb-4 text-sm uppercase tracking-widest ${percentage < 50 ? 'text-red-400' : percentage < 80 ? 'text-yellow-400' : 'text-green-400'}`}>Identified Weak Areas:</h4>
                {weakAreas.length > 0 ? (
                  <ul className={`list-disc list-inside space-y-2 ${percentage < 50 ? 'text-red-200' : percentage < 80 ? 'text-yellow-200' : 'text-green-200'}`}>
                    {weakAreas.map((area, idx) => (
                      <li key={idx} className="marker:text-current">{area}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-green-300 font-medium">No critical weaknesses identified. Flawless execution.</p>
                )}
              </div>
            </div>
            <div className="flex gap-4">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setPhase("REVIEW")}
                className="bg-foreground text-background px-6 py-4 rounded-xl font-bold shadow-glow transition-all w-full text-lg"
              >
                Enter Mistake Review Mode
              </motion.button>
            </div>
          </motion.div>
        )}

        {phase === "REVIEW" && (
          <motion.div key="review" {...phaseVariants} className="flex flex-col gap-8 w-full">
            <div className="flex justify-between items-center border-b border-glass-border pb-5">
              <h2 className="text-3xl font-bold text-foreground drop-shadow-sm">Mistake Review Mode</h2>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setPhase("INPUT");
                  setTopic("");
                  setCurrentQuestion(0);
                  setAnswers([]);
                  setScoreDetails([]);
                  setErrorMsg("");
                }}
                className="text-sm font-bold border border-glass-border bg-glass-surface backdrop-blur-md px-5 py-2.5 rounded-full hover:bg-foreground/10 transition-colors text-foreground"
              >
                Restart Session
              </motion.button>
            </div>
            
            <div className="flex flex-col gap-8 pb-20">
              {currentBank.map((q, idx) => (
                <div key={idx} className="bg-glass-surface backdrop-blur-xl p-8 rounded-3xl border border-glass-border shadow-glow">
                  <div className="flex justify-between items-start mb-6 pb-5 border-b border-white/10">
                     <h3 className="text-lg font-bold text-foreground max-w-[85%] leading-relaxed">Q{idx + 1}: {q.q}</h3>
                     <span className={`text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-md ${scoreDetails[idx]?.points === 1 ? 'bg-green-900/40 text-green-400 border border-green-500/30' : scoreDetails[idx]?.points === 0.5 ? 'bg-yellow-900/40 text-yellow-400 border border-yellow-500/30' : 'bg-red-900/40 text-red-400 border border-red-500/30'}`}>
                        {scoreDetails[idx]?.points === 1 ? 'Correct' : scoreDetails[idx]?.points === 0.5 ? 'Partial' : 'Failed'}
                     </span>
                  </div>
                  
                  <div className="flex flex-col gap-6">
                    <div>
                      <span className="text-xs uppercase font-bold text-neutral-400 tracking-widest">Your Answer</span>
                      <p className="text-neutral-300 bg-bg-base/20 p-5 rounded-xl mt-3 border border-white/5 text-sm italic shadow-inner">
                        {answers[idx] || "No answer provided."}
                      </p>
                    </div>
                    
                    <div className="bg-blue-900/10 p-6 rounded-xl border border-blue-500/20 shadow-sm">
                      <span className="text-xs uppercase font-bold text-blue-400 tracking-widest">Expected Concept</span>
                      <p className="text-blue-100 mt-3 text-sm leading-relaxed">{q.expected}</p>
                    </div>

                    {scoreDetails[idx]?.points < 1 && (
                      <div className="bg-red-900/10 p-6 rounded-xl border border-red-500/20 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                        <span className="text-xs uppercase font-bold text-red-400 tracking-widest">Why You Likely Failed</span>
                        <p className="text-red-200 mt-3 text-sm leading-relaxed font-medium">{q.failureReason}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {phase === "NOTEBOOK" && (
          <motion.div key="notebook" {...phaseVariants} className="flex flex-col gap-8 w-full pb-20">
            <div className="flex justify-between items-center border-b border-glass-border pb-5">
              <h2 className="text-3xl font-bold text-foreground drop-shadow-sm">The Mistake Log</h2>
              <button 
                onClick={() => setPhase("INPUT")}
                className="text-sm font-bold border border-glass-border bg-glass-surface px-5 py-2 rounded-full hover:bg-white/10"
              >
                Close
              </button>
            </div>
            
            {notebook.length === 0 ? (
              <div className="text-center text-neutral-500 py-10">Your notebook is empty. Go fail a quiz.</div>
            ) : (
              <div className="flex flex-col gap-6">
                {notebook.map((entry) => (
                  <div key={entry.id} className="bg-glass-surface backdrop-blur-xl p-6 rounded-2xl border border-glass-border shadow-glow relative overflow-hidden">
                    <div className={`absolute top-0 left-0 w-1 h-full ${entry.type === 'CRUCIBLE' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded ${entry.type === 'CRUCIBLE' ? 'bg-red-900/40 text-red-400' : 'bg-yellow-900/40 text-yellow-400'}`}>{entry.type}</span>
                        <span className="text-sm font-bold text-neutral-300 capitalize">{entry.topic}</span>
                      </div>
                      <span className="text-xs text-neutral-500 font-mono">{entry.date}</span>
                    </div>
                    
                    <h3 className="text-lg font-bold text-foreground mb-4">{entry.question}</h3>
                    
                    <div className="flex flex-col gap-4">
                      <div className="bg-bg-base/30 p-4 rounded-xl border border-white/5">
                        <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-widest">Your Attempt</span>
                        <p className="text-neutral-300 mt-2 text-sm italic">{entry.yourAnswer || "[Blank]"}</p>
                      </div>
                      
                      <div className="bg-blue-900/10 p-4 rounded-xl border border-blue-500/20">
                        <span className="text-[10px] uppercase font-bold text-blue-400 tracking-widest">IIT Graduate Standard</span>
                        <p className="text-blue-100 mt-2 text-sm leading-relaxed">{entry.expected}</p>
                      </div>

                      {entry.type === 'QUIZ' && entry.reason && (
                        <div className="bg-red-900/10 p-4 rounded-xl border border-red-500/20">
                          <span className="text-[10px] uppercase font-bold text-red-400 tracking-widest">Core Misunderstanding</span>
                          <p className="text-red-200 mt-2 text-sm">{entry.reason}</p>
                        </div>
                      )}

                      {entry.type === 'CRUCIBLE' && entry.evaluation && (
                        <div className="flex flex-col gap-3">
                          <div className="bg-glass-surface p-4 rounded-xl border border-white/5">
                            <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest">Conceptual Clarity</span>
                            <p className="text-neutral-200 mt-2 text-sm">{entry.evaluation.clarity}</p>
                          </div>
                          <div className="bg-yellow-900/10 p-4 rounded-xl border border-yellow-500/20">
                            <span className="text-[10px] uppercase font-bold text-yellow-500 tracking-widest">Missing Mechanisms & Jargon</span>
                            <p className="text-yellow-200 mt-2 text-sm">{entry.evaluation.missing} {entry.evaluation.jargon}</p>
                          </div>
                          <div className="bg-red-900/10 p-4 rounded-xl border border-red-500/20">
                            <span className="text-[10px] uppercase font-bold text-red-400 tracking-widest">Weak Understanding</span>
                            <p className="text-red-200 mt-2 text-sm font-bold">{entry.evaluation.weakness}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        </AnimatePresence>

      </div>
    </main>
  );
}
