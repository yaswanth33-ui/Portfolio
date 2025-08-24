"use client";
import React, { useState } from 'react';
import { Panel } from '../Panel';

export const SimilarityDemo: React.FC = () => {
  const [a, setA] = useState('Large language models enable new AI capabilities.');
  const [b, setB] = useState('LLMs unlock novel artificial intelligence use cases.');
  const [score, setScore] = useState<number | null>(null);
  const [meta, setMeta] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if(!a.trim() || !b.trim()) return; setLoading(true); setScore(null); setMeta(null);
    try { const res = await fetch('/api/similarity',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ text1:a, text2:b })}); const body = await res.json(); if(res.ok && body?.ok){ setScore(body.score); setMeta({ model: body.model, method: body.method }); } } catch {}
    setLoading(false);
  };

  return (
    <Panel title="Text Similarity" subtitle="Embedding cosine similarity.">
      <div className="grid md:grid-cols-2 gap-4">
        <textarea value={a} onChange={e=>setA(e.target.value)} className="w-full h-32 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-xs" />
        <textarea value={b} onChange={e=>setB(e.target.value)} className="w-full h-32 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-xs" />
      </div>
      <button onClick={run} disabled={loading} className="px-4 py-2 rounded-md bg-gradient-to-r from-neon-pink to-neon-cyan text-black font-medium text-sm">{loading? 'Computing…':'Compute'}</button>
      {score!==null && (
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1 h-3 rounded bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-neon-pink to-neon-cyan" style={{ width: `${(score*100).toFixed(1)}%` }} /></div>
          <span className="text-xs text-gray-200 tabular-nums">{(score*100).toFixed(1)}%</span>
        </div>
      )}
      <div className="text-[10px] text-gray-400 mt-2">{meta && <span className="mr-3">{meta.method==='hf'? 'Embedding': 'Overlap'}: {meta.model}</span>}Higher = more related.</div>
    </Panel>
  );
};
