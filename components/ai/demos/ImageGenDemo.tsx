"use client";
import React, { useState } from 'react';
import { Panel } from '../Panel';
import { useAIShowcase } from '../AIShowcaseContext';

export const ImageGenDemo: React.FC = () => {
  const { generatedImage, setGeneratedImage } = useAIShowcase();
  const [prompt, setPrompt] = useState('A serene sunset over a misty lake, cinematic, vivid colors.');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if(!prompt.trim()) return; setLoading(true); setGeneratedImage(null);
    try {
      const res = await fetch('/api/image-generation',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ prompt }) });
      const body = await res.json(); if(res.ok && body?.ok && body.image) setGeneratedImage(body.image);
    } catch {}
    setLoading(false);
  };

  return (
    <Panel title="Image Generation" subtitle="Turn a prompt into an image.">
      <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full h-28 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-sm" />
      <div className="flex gap-4 items-start mt-2">
        <button onClick={generate} disabled={loading} className="px-4 py-2 rounded-md bg-gradient-to-r from-neon-pink to-neon-cyan text-black font-medium text-sm">{loading? 'Generating…':'Generate'}</button>
        <div className="flex-1">
          {generatedImage ? (
            <div className="w-full aspect-video rounded-lg overflow-hidden border border-white/10">
              <img src={generatedImage} alt="generated" className="object-cover w-full h-full" />
            </div>
          ) : (<div className="text-[11px] text-gray-500">No image yet.</div>)}
        </div>
      </div>
    </Panel>
  );
};
