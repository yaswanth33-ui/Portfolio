"use client";
import React, { useState } from 'react';
import { Panel } from '../Panel';
import { ThreePreview } from '../ThreePreview';
import { useAIShowcase } from '../AIShowcaseContext';

export const Fusion3DDemo: React.FC = () => {
  const { fusionImage, setFusionImage } = useAIShowcase();
  const [imgPrompt, setImgPrompt] = useState('Nebula sky gradient, vibrant, cinematic');
  const [threePrompt, setThreePrompt] = useState('A crystalline floating island with waterfalls');
  const [params, setParams] = useState<any | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [threeLoading, setThreeLoading] = useState(false);
  const [texMode, setTexMode] = useState<'gen'|'none'|'upload'>('gen');
  const [uploadData, setUploadData] = useState<string | null>(null);
  const [orbit, setOrbit] = useState(true); const [physics, setPhysics] = useState(false);

  const generateImage = async () => {
    if(!imgPrompt.trim()) return; setGenLoading(true); setFusionImage(null);
    try { const res = await fetch('/api/image-generation',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ prompt: imgPrompt })}); const body = await res.json(); if(res.ok && body?.ok && body.image) setFusionImage(body.image); } catch {}
    setGenLoading(false);
  };

  const generate3D = async () => {
    setThreeLoading(true); setParams(null);
    try { const tex = texMode==='gen'? fusionImage : texMode==='upload'? uploadData : undefined; const res = await fetch('/api/image3d',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ prompt: threePrompt, image: tex })}); const body = await res.json(); if(res.ok && body?.ok) setParams(body); } catch {}
    setThreeLoading(false);
  };

  return (
    <Panel title="Image → 3D Fusion" subtitle="Generate an image and map onto 3D.">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-[11px] font-medium text-gray-300 mb-1">Image Prompt</label>
          <textarea value={imgPrompt} onChange={e=>setImgPrompt(e.target.value)} className="w-full h-24 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-xs" />
          <button onClick={generateImage} disabled={genLoading} className="mt-2 px-3 py-1.5 rounded bg-gradient-to-r from-neon-pink to-neon-cyan text-black text-xs font-medium">{genLoading? 'Generating…':'Generate Image'}</button>
          <div className="mt-3 w-full aspect-video rounded bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden">
            {fusionImage ? <img src={fusionImage} alt="fusion" className="object-cover w-full h-full" /> : <span className="text-[10px] text-gray-500">No image</span>}
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-gray-300 mb-1">3D Prompt (optional)</label>
          <textarea value={threePrompt} onChange={e=>setThreePrompt(e.target.value)} className="w-full h-24 p-3 rounded bg-black/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-xs" />
          <div className="flex flex-wrap gap-3 mt-2 text-[10px] items-center">
            <label className={`flex items-center gap-1 ${!fusionImage && texMode==='gen' ? 'opacity-40':''}`}> <input type="radio" name="fusionTex" value="gen" disabled={!fusionImage} checked={texMode==='gen'} onChange={()=>setTexMode('gen')} className="accent-neon-pink"/>Gen</label>
            <label className="flex items-center gap-1"> <input type="radio" name="fusionTex" value="none" checked={texMode==='none'} onChange={()=>setTexMode('none')} className="accent-neon-pink"/>None</label>
            <label className="flex items-center gap-1"> <input type="radio" name="fusionTex" value="upload" checked={texMode==='upload'} onChange={()=>setTexMode('upload')} className="accent-neon-pink"/>Upload</label>
            {texMode==='upload' && <input type="file" accept="image/*" className="text-[10px]" onChange={e=>{const f=e.target.files?.[0]; if(!f){setUploadData(null);return;} if(f.size>2_000_000){alert('Too large');return;} const r=new FileReader(); r.onload=()=>setUploadData(String(r.result)); r.readAsDataURL(f);} } />}
            <label className="flex items-center gap-1"><input type="checkbox" checked={orbit} onChange={e=>setOrbit(e.target.checked)} className="accent-neon-pink"/>Orbit</label>
            <label className="flex items-center gap-1"><input type="checkbox" checked={physics} onChange={e=>setPhysics(e.target.checked)} className="accent-neon-pink"/>Physics</label>
          </div>
          <button onClick={generate3D} disabled={threeLoading || (!fusionImage && texMode==='gen')} className="mt-3 px-3 py-1.5 rounded bg-gradient-to-r from-neon-pink to-neon-cyan text-black text-xs font-medium">{threeLoading? 'Creating…':'Create 3D'}</button>
        </div>
      </div>
      <div className="mt-6 w-full h-64 rounded-lg border border-white/10 bg-black/30 relative overflow-hidden">
        <ThreePreview params={params} textureImage={texMode==='gen'? fusionImage : texMode==='upload'? uploadData : null} orbit={orbit} physics={physics} />
        {!params && !threeLoading && <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-500">No 3D object yet.</div>}
      </div>
    </Panel>
  );
};
