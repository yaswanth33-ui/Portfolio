"use client";
import React, { useState } from 'react';
import { Panel } from '../Panel';

export const SummarizeDemo: React.FC = () => {
  const [text, setText] = useState('Artificial intelligence enables new capabilities across domains, but responsible deployment requires careful consideration.');
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const summarize = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/summarize',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ text, maxSentences: 3 }) });
      const body = await res.json(); if(res.ok && body?.ok) setSummary(body.summary || null); else setSummary(text.slice(0,200)+(text.length>200?'…':''));
    } catch { setSummary(text.slice(0,200)+(text.length>200?'…':'')); }
    setLoading(false);
  };
  return (
    <Panel title="Summarization" subtitle="Condense long text into key points.">
      <textarea value={text} onChange={e=>setText(e.target.value)} className="w-full h-32 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-sm" />
      <div className="flex items-center gap-3 mt-2">
        <button onClick={summarize} disabled={loading} className="px-4 py-2 rounded-md bg-gradient-to-r from-neon-pink to-neon-cyan text-black font-medium text-sm">{loading? 'Summarizing…':'Summarize'}</button>
        <div className="flex-1 text-xs text-gray-400">Extractive + fallback heuristics.</div>
      </div>
      <div className="mt-3 p-3 rounded bg-black/40 border border-white/10 min-h-[80px] text-sm whitespace-pre-wrap">{loading? 'Working…' : (summary || 'No summary yet.')}</div>
    </Panel>
  );
};
