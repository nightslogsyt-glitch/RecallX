"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";

const DEFAULT_SETTINGS = {
  theme: "dark",
  difficulty: "medium",
  personality: "concept",
  questionCount: 5,
  openRouterApiKey: "",
  openRouterModel: "google/gemini-3.5-flash"
};

const PERSONALITIES = [
  { id: "ruthless", name: "Ruthless Examiner", desc: "Strict conceptual pressure with harsh evaluation." },
  { id: "friendly", name: "Friendly Teacher", desc: "Supportive but challenging guidance." },
  { id: "concept", name: "Concept Trainer", desc: "Focuses deeply on weak conceptual understanding." },
  { id: "pressure", name: "Pressure Mode", desc: "Extremely high stakes and rapid-fire feeling." }
];

const DIFFICULTIES = ["easy", "medium", "hard", "brain destroyer"];

export default function Settings() {
  const router = useRouter();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      const saved = localStorage.getItem("recallx_settings");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
          if (parsed.theme) setTheme(parsed.theme);
        } catch (e) {
          console.error("Failed to parse recallx_settings from localStorage. Clearing corrupted data.", e);
          localStorage.removeItem("recallx_settings");
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [setTheme]);

  const updateSetting = (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    localStorage.setItem("recallx_settings", JSON.stringify(updated));
    if (key === "theme") setTheme(value);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    document.documentElement.classList.remove("dark");
  };

  if (!mounted) return null;

  return (
    <motion.main 
      initial={{ opacity: 0, y: 15, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen bg-transparent text-foreground p-8 flex flex-col items-center justify-center font-sans relative z-10"
    >
      <div className="w-full max-w-3xl bg-glass-surface backdrop-blur-2xl p-10 md:p-12 rounded-[2rem] shadow-glow-lg border border-glass-border relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-foreground/20 to-transparent"></div>
        
        <div className="flex justify-between items-center mb-10 border-b border-glass-border pb-6">
          <h2 className="text-3xl font-black tracking-tight text-foreground drop-shadow-md">Preferences</h2>
          <div className="flex gap-3">
            <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/notes")} 
              className="text-sm font-bold tracking-wider uppercase border border-green-900/50 bg-green-900/20 px-5 py-2.5 rounded-full hover:bg-green-900/40 transition-all text-green-100"
            >
              Notes
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/")} 
              className="text-sm font-bold tracking-wider uppercase border border-glass-border bg-glass-surface backdrop-blur-md px-5 py-2.5 rounded-full hover:bg-foreground/10 transition-all text-foreground"
            >
              Cancel
            </motion.button>
          </div>
        </div>
        
        <div className="flex flex-col gap-10">
          
          {/* API CONFIGURATION */}
          <section className="bg-bg-base/50 p-8 rounded-3xl border border-glass-border shadow-inner">
            <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50 mb-5">Model Configuration</h2>
            <div className="flex flex-col gap-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-foreground/50 mb-2">OpenRouter API Key</label>
                <input 
                  type="password" 
                  placeholder="sk-or-v1-..." 
                  value={settings.openRouterApiKey}
                  onChange={(e) => updateSetting("openRouterApiKey", e.target.value)}
                  className="w-full bg-glass-surface border border-glass-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
                />
                <p className="text-[10px] text-red-500 mt-2 uppercase tracking-wide">Required: Enter your OpenRouter API key for the app to work.</p>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-foreground/50 mb-2">Model</label>
                <select 
                  value={settings.openRouterModel}
                  onChange={(e) => updateSetting("openRouterModel", e.target.value)}
                  className="w-full bg-glass-surface border border-glass-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20 appearance-none"
                >
                  <option value="google/gemini-3.5-flash">Gemini 3.5 Flash (Agentic/Fast)</option>
                  <option value="openai/gpt-5.5">OpenAI GPT-5.5 (Current Flagship)</option>
                  <option value="anthropic/claude-fable-5">Anthropic Claude Fable 5 (New Flagship)</option>
                  <option value="anthropic/claude-mythos-5">Anthropic Claude Mythos 5</option>
                  <option value="google/gemini-3.1-pro-preview">Gemini 3.1 Pro (Reasoning)</option>
                  <option value="meta-llama/llama-4-maverick">Meta Llama 4 Maverick (1M Context)</option>
                  <option value="openai/gpt-5.4-mini">OpenAI GPT-5.4 Mini</option>
                </select>
              </div>
            </div>
          </section>

          {/* THEME */}
          <section className="bg-bg-base/50 p-8 rounded-3xl border border-glass-border shadow-inner">
            <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50 mb-5">Theme</h2>
            <div className="flex gap-4">
              {["light", "dark"].map(t => (
                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  key={t}
                  onClick={() => updateSetting("theme", t)}
                  className={`flex-1 py-4 rounded-xl font-bold capitalize transition-all shadow-sm ${settings.theme === t ? 'bg-foreground text-background shadow-glow' : 'bg-glass-surface text-foreground/60 border border-glass-border hover:bg-foreground/10'}`}
                >
                  {t}
                </motion.button>
              ))}
            </div>
          </section>

          {/* DIFFICULTY */}
          <section className="bg-bg-base/50 p-8 rounded-3xl border border-glass-border shadow-inner">
            <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50 mb-5">Difficulty Level</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DIFFICULTIES.map(d => (
                <motion.button
                  key={d}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => updateSetting("difficulty", d)}
                  className={`flex flex-col items-start p-5 rounded-2xl border text-left transition-all ${settings.difficulty === d ? 'bg-foreground/10 border-foreground shadow-glow' : 'bg-glass-surface border-glass-border hover:bg-foreground/5'}`}
                >
                  <span className="font-bold text-foreground capitalize text-lg">{d}</span>
                  <span className="text-sm text-foreground/60 mt-2">
                    {d === "easy" ? "Basic Recall & Definitions" : d === "medium" ? "Applied Knowledge" : d === "hard" ? "Deep Critical Thinking" : "Maximum Pressure & Trickery"}
                  </span>
                </motion.button>
              ))}
            </div>
          </section>

          {/* QUESTION COUNT */}
          <section className="bg-bg-base/50 p-8 rounded-3xl border border-glass-border shadow-inner">
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-bold uppercase tracking-widest text-foreground/50">Number of Questions</label>
                <span className="text-xl font-black text-background bg-foreground px-4 py-1 rounded-lg">{settings.questionCount}</span>
              </div>
              <input 
                type="range" 
                min="3" max="15" 
                value={settings.questionCount}
                onChange={(e) => updateSetting("questionCount", parseInt(e.target.value))}
                className="w-full h-3 bg-glass-surface rounded-lg appearance-none cursor-pointer accent-foreground mt-4 border border-glass-border"
              />
            </div>
          </section>

          {/* PERSONALITY */}
          <section className="bg-bg-base/50 p-8 rounded-3xl border border-glass-border shadow-inner">
            <h2 className="text-sm font-bold uppercase tracking-widest text-foreground/50 mb-5">Evaluator Personality</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PERSONALITIES.map(p => (
                <motion.button
                  key={p.id}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => updateSetting("personality", p.id)}
                  className={`flex flex-col items-start p-5 rounded-2xl border text-left transition-all ${settings.personality === p.id ? 'bg-foreground/10 border-foreground shadow-glow' : 'bg-glass-surface border-glass-border hover:bg-foreground/5'}`}
                >
                  <span className="font-bold text-foreground text-lg">{p.name}</span>
                  <span className="text-sm text-foreground/60 mt-2">{p.desc}</span>
                </motion.button>
              ))}
            </div>
          </section>

          <div className="flex justify-between items-center mt-6 pt-6 border-t border-glass-border">
            <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={handleReset} 
              className="py-3 px-6 rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 font-bold hover:bg-red-500/20 transition-all"
            >
              Reset Defaults
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push("/")}
              className="bg-foreground text-background px-10 py-4 rounded-2xl font-black tracking-wide shadow-glow-lg hover:scale-105 transition-all"
            >
              Save & Start Quiz
            </motion.button>
          </div>
        </div>
      </div>
    </motion.main>
  );
}
