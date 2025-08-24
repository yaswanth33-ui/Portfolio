"use client";
import { useEffect, useState } from 'react';
import AIShowcase from '../sections/AIShowcase';

export function ShowcaseGate() {
  const [open, setOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [value, setValue] = useState('');
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const onChatOpen = () => setChatOpen(true);
    const onChatClose = () => setChatOpen(false);

    window.addEventListener('assistant:open', onChatOpen);
    window.addEventListener('assistant:close', onChatClose);
    return () => {
      window.removeEventListener('assistant:open', onChatOpen);
      window.removeEventListener('assistant:close', onChatClose);
    };
  }, []);

  const submit = () => {
    if (value.trim().toLowerCase() === 'show') {
      setUnlocked(true);
      setOpen(false);
      setValue('');
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('showcaseUnlocked', '1');
          window.dispatchEvent(new CustomEvent('showcase:unlocked'));
        }
      } catch (error) {
        console.error('Failed to save unlock state:', error);
      }
    }
  };
  const relock = () => {
    setUnlocked(false);
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('showcaseUnlocked');
        window.dispatchEvent(new CustomEvent('showcase:locked'));
      }
    } catch (error) {
      console.error('Failed to remove unlock state:', error);
    }
  };

  return (
    <>
      {!unlocked && !chatOpen && (
        <button
          aria-label="Unlock AI demos"
          onClick={() => setOpen((o) => !o)}
          className="fixed z-40 bottom-5 right-5 w-11 h-11 rounded-full bg-gradient-to-br from-neon-pink to-neon-cyan text-black shadow-lg shadow-neon-pink/30 hover:shadow-neon-cyan/40 flex items-center justify-center font-bold text-lg focus:outline-none focus:ring-2 focus:ring-neon-cyan/70"
        >
          {/*🔑*/}
        </button>
      )}
      {unlocked && (
        <button aria-label="Relock AI demos" onClick={relock} className="fixed z-40 bottom-5 right-5 w-11 h-11 rounded-full bg-gradient-to-br from-gray-700 to-gray-500 text-white shadow-lg shadow-black/40 hover:from-gray-600 hover:to-gray-400 flex items-center justify-center font-bold text-lg focus:outline-none focus:ring-2 focus:ring-neon-pink/60" title="Hide AI Showcase">
          🔒
        </button>
      )}
      {open && !unlocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={()=>setOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-neutral-900/90 border border-white/10 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold mb-2 text-white">Enter Access Key</h3>
            <p className="text-xs text-white/60 mb-4">Provide the key to reveal hidden AI showcase.</p>
            <input autoFocus value={value} onChange={e=>setValue(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter') submit(); }} placeholder="Type key..." className="w-full px-3 py-2 rounded-md bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:ring-1 focus:ring-neon-cyan" />
            <div className="mt-4 flex gap-3 justify-end">
              <button onClick={()=>setOpen(false)} className="px-3 py-1.5 rounded-md text-xs bg-white/10 hover:bg-white/15 text-white">Cancel</button>
              <button onClick={submit} className="px-4 py-1.5 rounded-md text-xs font-medium bg-gradient-to-r from-neon-pink to-neon-cyan text-black">Unlock</button>
            </div>
            <div className="mt-3 text-[10px] text-white/40">Hint: the key is <code className="text-neon-cyan">zeigen</code>.</div>
          </div>
        </div>
      )}
      {unlocked && <AIShowcase />}
    </>
  );
}
