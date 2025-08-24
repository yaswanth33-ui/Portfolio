"use client";
import React, { useState } from 'react';
import { Panel } from '../Panel';
import { ThreePreview } from '../ThreePreview';
import { useAIShowcase } from '../AIShowcaseContext';

export const Text3DDemo: React.FC = () => {
  const { generatedImage } = useAIShowcase();
  const [prompt, setPrompt] = useState('Crystal dragon egg with glowing runes');
  const [params, setParams] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [textureMode, setTextureMode] = useState<'none'|'gen'|'upload'>('none');
  const [uploadData, setUploadData] = useState<string | null>(null);
  const [orbit, setOrbit] = useState(true); const [physics, setPhysics] = useState(false);

  const run = async () => {
    if(!prompt.trim()) return; setLoading(true); setParams(null);
    try {
      const tex = textureMode==='gen'? generatedImage : textureMode==='upload'? uploadData : undefined;
      const res = await fetch('/api/text3d',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ prompt, image: tex }) });
      const body = await res.json(); if(res.ok && body?.ok) setParams(body);
    } catch {}
    setLoading(false);
  };

  return (
    <Panel title="Text → 3D" subtitle="Procedural geometry + material from text.">
      <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full h-24 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-sm" />
      <div className="flex flex-wrap gap-4 text-[11px] mt-2 items-center">
        <label className="flex items-center gap-1"><input type="radio" name="t3dtex" value="none" checked={textureMode==='none'} onChange={()=>setTextureMode('none')} className="accent-neon-pink"/>None</label>
        <label className={`flex items-center gap-1 ${!generatedImage?'opacity-40':''}`}><input type="radio" name="t3dtex" value="gen" disabled={!generatedImage} checked={textureMode==='gen'} onChange={()=>setTextureMode('gen')} className="accent-neon-pink"/>Gen</label>
        <label className="flex items-center gap-1"><input type="radio" name="t3dtex" value="upload" checked={textureMode==='upload'} onChange={()=>setTextureMode('upload')} className="accent-neon-pink"/>Upload</label>
        {textureMode==='upload' && <input type="file" accept="image/*" className="text-[10px]" onChange={e=>{const f=e.target.files?.[0]; if(!f){setUploadData(null);return;} if(f.size>2_000_000){alert('Too large');return;} const r=new FileReader(); r.onload=()=>setUploadData(String(r.result)); r.readAsDataURL(f);} } />}
        <label className="flex items-center gap-1"><input type="checkbox" checked={orbit} onChange={e=>setOrbit(e.target.checked)} className="accent-neon-pink"/>Orbit</label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={physics} onChange={e=>setPhysics(e.target.checked)} className="accent-neon-pink"/>Physics</label>
      </div>
      <button onClick={run} disabled={loading} className="mt-2 px-4 py-2 rounded-md bg-gradient-to-r from-neon-pink to-neon-cyan text-black font-medium text-sm">{loading? 'Generating…':'Generate 3D'}</button>
      <div className="mt-4 w-full h-64 rounded-lg border border-white/10 bg-black/40 relative overflow-hidden">
        <ThreePreview params={params} textureImage={textureMode==='gen'? generatedImage : textureMode==='upload'? uploadData : null} orbit={orbit} physics={physics} />
        {!params && !loading && <div className="absolute inset-0 flex items-center justify-center text-[11px] text-gray-500">No object yet.</div>}
      </div>
    </Panel>
  );
};
