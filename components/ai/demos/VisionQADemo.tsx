"use client";
import React, { useState } from 'react';
import { Panel } from '../Panel';
import { useAIShowcase } from '../AIShowcaseContext';

export const VisionQADemo: React.FC = () => {
  const { generatedImage } = useAIShowcase();
  const [mode, setMode] = useState<'upload'|'generated'>('upload');
  const [upload, setUpload] = useState<string | null>(null);
  const [question, setQuestion] = useState('What is in the image?');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const ask = async () => {
    const img = mode==='generated'? generatedImage : upload;
    if(!img || !question.trim()) return; setLoading(true); setAnswer(null);
    try { const res = await fetch('/api/visionqa',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ image: img, question })}); const body = await res.json(); if(res.ok && body?.ok) setAnswer(body.answer || '(no answer)'); else setAnswer(body.error || 'Failed.'); } catch { setAnswer('Error performing VQA.'); }
    setLoading(false);
  };
  return (
    <Panel title="Vision QA" subtitle="Ask a question about an image.">
      <div className="flex flex-wrap gap-4 text-[11px] mb-2 items-center">
        <label className="flex items-center gap-1"><input type="radio" name="vqaMode" value="upload" checked={mode==='upload'} onChange={()=>setMode('upload')} className="accent-neon-pink"/>Upload</label>
        <label className={`flex items-center gap-1 ${!generatedImage?'opacity-40':''}`}> <input type="radio" name="vqaMode" value="generated" disabled={!generatedImage} checked={mode==='generated'} onChange={()=>setMode('generated')} className="accent-neon-pink"/>Gen Image</label>
        {mode==='upload' && <input type="file" accept="image/*" className="text-[10px]" onChange={e=>{const f=e.target.files?.[0]; if(!f){setUpload(null);return;} if(f.size>3_000_000){alert('Too large');return;} const r=new FileReader(); r.onload=()=>setUpload(String(r.result)); r.readAsDataURL(f);} } />}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="w-full aspect-video rounded-lg border border-white/10 bg-black/40 flex items-center justify-center overflow-hidden">
          {(mode==='generated'? generatedImage : upload) ? <img src={(mode==='generated'? generatedImage : upload) || ''} alt="vqa" className="object-cover w-full h-full" /> : <span className="text-[10px] text-gray-500">No image</span>}
        </div>
        <div>
          <textarea value={question} onChange={e=>setQuestion(e.target.value)} className="w-full h-32 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-xs" />
          <button onClick={ask} disabled={loading} className="mt-2 px-3 py-1.5 rounded bg-gradient-to-r from-neon-pink to-neon-cyan text-black text-xs font-medium">{loading? 'Answering…':'Ask'}</button>
          <div className="mt-3 p-3 rounded bg-black/40 border border-white/10 min-h-[90px] text-sm whitespace-pre-wrap">{loading? 'Analyzing…' : (answer || 'No answer yet.')}</div>
        </div>
      </div>
    </Panel>
  );
};
