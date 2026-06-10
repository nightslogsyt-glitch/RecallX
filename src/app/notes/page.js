"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function NotesPage() {
  const router = useRouter();
  
  // Settings context
  const [settings, setSettings] = useState({ openRouterApiKey: "", openRouterModel: "google/gemini-2.5-flash" });
  
  // Notes state
  const [notes, setNotes] = useState([]);
  const [activeNoteId, setActiveNoteId] = useState(null);
  
  // Generation state
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [mounted, setMounted] = useState(false);

  // Load notes and settings on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      const savedSettings = localStorage.getItem("recallx_settings");
      if (savedSettings) {
        try {
          setSettings(JSON.parse(savedSettings));
        } catch (e) {
          console.error(e);
        }
      }
      
      const savedNotes = localStorage.getItem("recallx_notes");
      if (savedNotes) {
        try {
          const parsedNotes = JSON.parse(savedNotes);
          setNotes(parsedNotes);
          if (parsedNotes.length > 0) {
            setActiveNoteId(parsedNotes[0].id);
          }
        } catch (e) {
          console.error("Failed to parse notes", e);
        }
      }
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Save notes when changed
  useEffect(() => {
    if (!mounted) return;
    const timer = setTimeout(() => {
      localStorage.setItem("recallx_notes", JSON.stringify(notes));
    }, 500);
    return () => clearTimeout(timer);
  }, [notes, mounted]);

  const handleGenerateNotes = async (e) => {
    if (e) e.preventDefault();
    if (!topic.trim()) {
      setErrorMsg("Please enter a topic to generate notes for.");
      return;
    }
    
    setErrorMsg("");
    setIsGenerating(true);

    try {
      const res = await fetch("/api/generate-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          topic: topic.trim(),
          apiKey: settings.openRouterApiKey,
          model: settings.openRouterModel
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate notes");
      }

      const newNote = {
        id: Date.now().toString(),
        topic: topic.trim(),
        content: data.notes,
        createdAt: new Date().toLocaleString()
      };

      setNotes(prev => [newNote, ...prev]);
      setActiveNoteId(newNote.id);
      setTopic("");
    } catch (err) {
      setErrorMsg(err.message || "Failed to generate notes.");
    } finally {
      setIsGenerating(false);
    }
  };

  const updateActiveNote = (newContent) => {
    setNotes(prev => prev.map(note => 
      note.id === activeNoteId ? { ...note, content: newContent } : note
    ));
  };

  const createBlankNote = () => {
    const newNote = {
      id: Date.now().toString(),
      topic: "Untitled Note",
      content: "",
      createdAt: new Date().toLocaleString()
    };
    setNotes(prev => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
  };

  const deleteActiveNote = () => {
    const filtered = notes.filter(n => n.id !== activeNoteId);
    setNotes(filtered);
    setActiveNoteId(filtered.length > 0 ? filtered[0].id : null);
  };

  const activeNote = notes.find(n => n.id === activeNoteId);

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-transparent text-foreground p-4 md:p-8 flex flex-col font-sans h-screen overflow-hidden">
      
      {/* App Header */}
      <header className="w-full flex justify-between items-center max-w-7xl mx-auto z-10 mb-6 flex-shrink-0">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground drop-shadow-glow cursor-pointer" onClick={() => router.push("/")}>
            RecallX <span className="text-sm font-normal text-neutral-400 ml-2">Interactive Notes</span>
          </h1>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="flex gap-3">
          <button onClick={() => router.push("/")} className="text-[14px] font-bold tracking-[1px] border border-glass-border px-5 py-2.5 rounded-full bg-glass-surface hover:bg-white/5 backdrop-blur-md text-foreground transition-all duration-300">
            Core Learning
          </button>
        </motion.div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex w-full max-w-7xl mx-auto z-10 gap-6 overflow-hidden">
        
        {/* Sidebar */}
        <div className="w-1/3 max-w-xs flex flex-col gap-4 overflow-hidden bg-glass-surface backdrop-blur-xl border border-glass-border rounded-3xl p-4 shadow-glow-lg flex-shrink-0">
          
          {/* Generation UI */}
          <div className="flex flex-col gap-3 pb-4 border-b border-white/10">
            <h2 className="text-sm font-black uppercase tracking-widest text-neutral-400 pl-2">Generate Notes</h2>
            <input 
              type="text" 
              placeholder="e.g. Thermodynamics..." 
              className="bg-bg-base/30 border border-white/10 p-3 rounded-xl text-sm focus:outline-none focus:border-white/30 text-foreground placeholder-neutral-500 transition-all"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerateNotes()}
            />
            <button 
              onClick={handleGenerateNotes}
              disabled={isGenerating || !topic.trim()}
              className="bg-foreground text-background font-bold py-2 rounded-xl disabled:opacity-50 text-sm hover:scale-[1.02] transition-transform"
            >
              {isGenerating ? "Generating..." : "Generate AI Notes"}
            </button>
            {errorMsg && <p className="text-xs text-red-400 px-2 font-medium">{errorMsg}</p>}
          </div>

          {/* Notes List */}
          <div className="flex justify-between items-center px-2 mt-2">
            <h2 className="text-sm font-black uppercase tracking-widest text-neutral-400">Your Notes</h2>
            <button onClick={createBlankNote} className="text-xl leading-none text-neutral-400 hover:text-white transition-colors">+</button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-1 space-y-2 flex flex-col">
            <AnimatePresence>
              {notes.length === 0 ? (
                <p className="text-xs text-neutral-500 text-center py-6 px-4 italic">No notes found. Generate one or create a blank note.</p>
              ) : (
                notes.map(note => (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setActiveNoteId(note.id)}
                    className={`cursor-pointer p-4 rounded-2xl border transition-all ${activeNoteId === note.id ? 'bg-white/10 border-white/30 shadow-sm' : 'bg-transparent border-transparent hover:bg-white/5'}`}
                  >
                    <h3 className="font-bold text-sm text-foreground truncate">{note.topic}</h3>
                    <p className="text-xs text-neutral-500 mt-1 font-mono">{note.createdAt}</p>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 bg-glass-surface backdrop-blur-xl border border-glass-border rounded-3xl p-6 shadow-glow-lg flex flex-col relative overflow-hidden">
          {isGenerating ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg-base/80 backdrop-blur-sm z-20 rounded-3xl">
               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
               <p className="text-lg font-bold animate-pulse">Forging rigorous notes...</p>
             </div>
          ) : null}

          {activeNote ? (
            <>
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/10">
                <input 
                  type="text" 
                  className="bg-transparent text-2xl font-black text-foreground focus:outline-none w-full border-none"
                  value={activeNote.topic}
                  onChange={(e) => setNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, topic: e.target.value } : n))}
                />
                <button onClick={deleteActiveNote} className="text-xs font-bold text-red-500 hover:text-red-400 hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition-colors ml-4">
                  Delete
                </button>
              </div>
              <textarea 
                className="flex-1 w-full bg-transparent resize-none focus:outline-none text-foreground/90 font-mono text-sm leading-relaxed"
                value={activeNote.content}
                onChange={(e) => updateActiveNote(e.target.value)}
                placeholder="Start typing your notes here..."
              />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-neutral-500">
              <p className="text-lg font-medium">Select a note or generate a new one.</p>
            </div>
          )}
        </div>
        
      </div>
    </main>
  );
}
