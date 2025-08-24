"use client";
import { useState, useRef, useCallback, useEffect } from 'react';
import { personal } from '../../config/personal';

export function ResumeViewer() {
  const [loaded, setLoaded] = useState(false);
  const [invertBg, setInvertBg] = useState(false);
  const frameRef = useRef<HTMLIFrameElement | null>(null);

  const handlePrint = useCallback(() => {
    if (frameRef.current?.contentWindow) {
      frameRef.current.contentWindow.focus();
      frameRef.current.contentWindow.print();
    } else {
      window.open('/resume.pdf');
    }
  }, []);

  const openNewTab = () => window.open('/resume.pdf', '_blank', 'noopener');
  const toggleInvert = () => setInvertBg(v => !v);

  // Basic keyboard shortcut (d = download, p = print)
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'd' && e.altKey) {
        const a = document.createElement('a');
        a.href = '/resume.pdf';
        a.download = 'resume.pdf';
        a.click();
      }
      if (e.key.toLowerCase() === 'p' && e.altKey) {
        handlePrint();
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [handlePrint]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight neon-text">Resume</h1>
          <p className="mt-2 text-sm text-gray-400 font-mono">
            {personal.name} • {personal.role} • {personal.location}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-mono">
          <a href="/resume.pdf" download className="px-4 py-2 rounded-md bg-gradient-to-r from-neon-cyan to-neon-pink text-black font-semibold shadow">Download</a>
          <button onClick={openNewTab} className="px-4 py-2 rounded-md border border-white/15 hover:border-neon-cyan transition">Open Tab</button>
          <button onClick={handlePrint} className="px-4 py-2 rounded-md border border-white/15 hover:border-neon-pink transition">Print</button>
          <button onClick={toggleInvert} className="px-4 py-2 rounded-md border border-white/15 hover:border-neon-purple transition">{invertBg ? 'Light View' : 'Dark View'}</button>
        </div>
      </div>
      <div className={`relative w-full rounded-2xl overflow-hidden border border-white/10 backdrop-blur-sm bg-gradient-to-br from-white/[0.05] to-white/[0.02] shadow-[0_0_0_0_rgba(0,0,0,0)] hover:shadow-[0_0_30px_-6px_rgba(0,255,255,0.25)] transition ${invertBg ? 'invert hue-rotate-180' : ''}`}>        
        {!loaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-xs font-mono tracking-wide text-gray-400 bg-black/40 backdrop-blur-sm">
            <div className="h-10 w-10 border-2 border-neon-cyan/30 border-t-neon-pink rounded-full animate-spin" />
            <p>Loading PDF…</p>
            <p className="text-[10px] text-gray-500">If this persists, use Download / Open Tab.</p>
          </div>
        )}
        <iframe
          ref={frameRef}
          src="/resume.pdf#view=FitH"
          title="Resume PDF"
          className="w-full h-[75vh] md:h-[82vh] bg-white"
          onLoad={() => setLoaded(true)}
        />
      </div>
      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between text-[11px] text-gray-500 font-mono">
        <p>Shortcuts: Alt + D (download), Alt + P (print). Dark View inverts colors for night / OLED.</p>
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${personal.email}`} className="hover:text-neon-cyan transition">{personal.email}</a>
          <a href={personal.socials.linkedin} target="_blank" rel="noopener" className="hover:text-neon-pink transition">LinkedIn</a>
          <a href={personal.socials.github} target="_blank" rel="noopener" className="hover:text-neon-purple transition">GitHub</a>
        </div>
      </div>
    </div>
  );
}
