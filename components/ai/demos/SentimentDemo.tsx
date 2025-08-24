"use client";
import React, { useState } from 'react';
import { Panel } from '../Panel';

export const SentimentDemo: React.FC = () => {
  const [text, setText] = useState('Exploring intelligent interfaces.');
  const [score, setScore] = useState<number | null>(null);
  const labels = ['Negative','Neutral','Positive'];

  function fakeInferSentiment(input: string) {
    const v = ((Array.from(input).reduce((s, ch) => s + ch.charCodeAt(0), 0) % 100) + 1) / 100;
    setScore(v);
  }
  async function runSentiment(input: string) {
    try {
      const res = await fetch('/api/sentiment', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ text: input }) });
      const body = await res.json();
      if(res.ok && body?.ok){ setScore(body.score ?? null); return; }
    } catch {}
    fakeInferSentiment(input);
  }

  return (
    <Panel title="Sentiment" subtitle="Short text scoring with fallback heuristic.">
      <textarea value={text} onChange={e=>setText(e.target.value)} className="w-full h-32 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-sm" />
      <div className="flex items-center gap-3 mt-2">
        <button onClick={()=>runSentiment(text)} className="px-4 py-2 rounded-md bg-gradient-to-r from-neon-pink to-neon-cyan text-black font-medium text-sm">Analyze</button>
        {score!==null && (
          <div className="flex-1">
            <div className="text-xs font-semibold text-gray-200 mb-1">Score {(score*100).toFixed(1)}%</div>
            <div className="w-full h-2 bg-white/10 rounded overflow-hidden">
              <div className="h-full bg-gradient-to-r from-neon-pink to-neon-cyan" style={{ width: `${score*100}%` }} />
            </div>
            <div className="mt-1 text-[11px] text-neon-sky">Predicted: {labels[Math.min(labels.length-1, Math.floor(score*labels.length))]}</div>
          </div>
        )}
      </div>
    </Panel>
  );
};
