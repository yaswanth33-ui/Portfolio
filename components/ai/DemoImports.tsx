"use client";
import dynamic from 'next/dynamic';

// Lightweight demos can be static imports (kept in main bundle if desired)
export { SentimentDemo } from './demos/SentimentDemo';
export { ImageGenDemo } from './demos/ImageGenDemo';
export { SummarizeDemo } from './demos/SummarizeDemo';
export { TextGenDemo } from './demos/TextGenDemo';
export { SimilarityDemo } from './demos/SimilarityDemo';
export { VisionQADemo } from './demos/VisionQADemo';

// Heavier 3D demos dynamically loaded to reduce initial JS.
export const Text3DDemo = dynamic(()=> import('./demos/Text3DDemo').then(m=>m.Text3DDemo), { ssr:false, loading: ()=> <div className="h-64 w-full flex items-center justify-center text-xs text-gray-400 animate-pulse">Loading 3D demo…</div> });
export const Fusion3DDemo = dynamic(()=> import('./demos/Fusion3DDemo').then(m=>m.Fusion3DDemo), { ssr:false, loading: ()=> <div className="h-64 w-full flex items-center justify-center text-xs text-gray-400 animate-pulse">Loading fusion demo…</div> });
