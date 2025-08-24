"use client";
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatMessage { role: 'user' | 'assistant'; content: string }

const systemIntro = `Hi, I'm your personal AI guide to this portfolio. Ask me about projects, skills, or vision.`;

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', content: systemIntro }]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [summary, setSummary] = useState<string | undefined>(undefined);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(()=>{ // auto scroll on new messages
    if(listRef.current){
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  },[messages, thinking]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setThinking(true);
    setInput('');
    // Real API call
    fetch('/api/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [...messages, userMsg], summary })
    }).then(async r => {
      if(!r.ok){
        const j = await r.json().catch(()=>({}));
        throw new Error(j.error || 'assist_failed');
      }
      return r.json();
    }).then(data => {
      const answer = data.reply || 'No answer generated.';
      setMessages(prev => [...prev, { role:'assistant', content: answer }]);
      if(data.summary) setSummary(data.summary);
    }).catch(err => {
      setMessages(prev => [...prev, { role:'assistant', content: 'Error: ' + err.message }]);
    }).finally(()=> setThinking(false));
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button onClick={() => setOpen(o => !o)} className="rounded-full bg-gradient-to-r from-neon-pink to-neon-cyan text-white px-4 py-2 shadow-lg text-sm font-medium hover-elevate animated-border">
        {open ? 'Close AI' : 'Ask AI'}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 20, scale:0.95 }} animate={{ opacity: 1, y: 0, scale:1 }} exit={{ opacity: 0, y: 10, scale:0.95 }} transition={{ type:'spring', stiffness:140, damping:18 }} className="w-80 mt-3 p-4 rounded-xl bg-black/90 border border-white/10 backdrop-blur space-y-3 text-xs max-h-[520px] flex flex-col animated-border">
            <div className="flex items-center justify-between text-[10px] font-mono tracking-wide text-gray-400">
              <span>AI GUIDE</span>
              <span className="text-neon-cyan animate-pulse-glow">beta</span>
            </div>
            <div ref={listRef} className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scroll">
              {messages.map((m, i) => (
                <motion.div layout key={i} className={`relative px-2 py-1.5 rounded-lg ${m.role==='assistant' ? 'bg-white/5 border border-white/10 text-neon-cyan' : 'bg-neon-pink/10 border border-neon-pink/40 text-gray-200'} animate-fade-in-up`}> 
                  <span className="font-mono uppercase mr-1 opacity-60">{m.role}</span>{m.content}
                </motion.div>
              ))}
              {thinking && (
                <div className="flex items-center gap-1 text-neon-cyan text-[10px] font-mono pl-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan/70 animate-pulse" style={{ animationDelay:'120ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan/40 animate-pulse" style={{ animationDelay:'240ms' }} />
                  <span>Thinking…</span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-1">
                {['skills','projects','contact'].map(k => (
                  <button key={k} onClick={()=>{ setInput(k); setTimeout(handleSend,10); }} className="text-[10px] px-2 py-1 rounded bg-white/5 border border-white/10 hover:border-neon-cyan/60 transition font-mono tracking-wide">
                    {k}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==='Enter' && handleSend()} placeholder="Ask about a project..." className="flex-1 bg-white/5 border border-white/10 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-neon-pink" />
                <button onClick={handleSend} className="px-3 py-1 rounded bg-neon-pink text-white font-medium hover-elevate">→</button>
              </div>
            </div>
            <div className="text-[9px] text-gray-500 font-mono text-center pt-1">Context aware • beta{summary ? ' • memory on' : ''}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
