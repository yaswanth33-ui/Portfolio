"use client";
import React, { useState } from 'react';
import { Panel } from '../Panel';

export const TextGenDemo: React.FC = () => {
  const [prompt, setPrompt] = useState('Explain quantum computing in simple terms.');
  const [output, setOutput] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tokens, setTokens] = useState(300);
  const [temp, setTemp] = useState(0.7);
  const [elaborate, setElaborate] = useState(true);

  const run = async () => {
    if(!prompt.trim()) return; setLoading(true); setOutput(null);
    try { const res = await fetch('/api/textgen',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ prompt, max_new_tokens: tokens, temperature: temp, elaborate })}); const body = await res.json(); if(res.ok && body?.ok) setOutput(body.output||null); else setOutput('Generation failed.'); } catch { setOutput('Error.'); }
    setLoading(false);
  };

  return (
    <Panel title="Text Generation" subtitle="Adjust tokens, temperature, elaboration.">
      <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full h-28 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-sm" />
      <div className="mt-3 grid md:grid-cols-3 gap-5 text-[11px] text-gray-300">
        <div><label className="font-medium">Max Tokens: {tokens}</label><input type="range" min={32} max={1024} step={32} value={tokens} onChange={e=>setTokens(parseInt(e.target.value))} className="w-full" /></div>
        <div><label className="font-medium">Temperature: {temp.toFixed(2)}</label><input type="range" min={0} max={1} step={0.05} value={temp} onChange={e=>setTemp(parseFloat(e.target.value))} className="w-full" /></div>
        <div className="flex items-end"><label className="flex items-center gap-2"><input type="checkbox" checked={elaborate} onChange={e=>setElaborate(e.target.checked)} className="accent-neon-pink"/>Elaborate</label></div>
      </div>
      <button onClick={run} disabled={loading} className="mt-3 px-4 py-2 rounded-md bg-gradient-to-r from-neon-pink to-neon-cyan text-black font-medium text-sm">{loading? 'Generating…':'Generate'}</button>
      <div className="mt-4 p-4 rounded-lg bg-black/40 border border-white/10 min-h-[120px] text-sm whitespace-pre-wrap">{loading? 'Model thinking…': (output || 'No output yet.')}</div>
    </Panel>
  );
};
