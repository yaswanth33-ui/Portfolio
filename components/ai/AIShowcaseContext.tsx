"use client";
import React, { createContext, useContext, useState, ReactNode } from 'react';

export type DemoKey = 'sentiment' | 'image' | 'summarize' | 'text3d' | 'image3d' | 'textgen' | 'similarity' | 'visionqa';

interface SharedState {
  generatedImage: string | null;
  setGeneratedImage: (v: string | null) => void;
  fusionImage: string | null;
  setFusionImage: (v: string | null) => void;
}

const Ctx = createContext<SharedState | null>(null);

export function AIShowcaseProvider({ children }: { children: ReactNode }) {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [fusionImage, setFusionImage] = useState<string | null>(null);
  return (
    <Ctx.Provider value={{ generatedImage, setGeneratedImage, fusionImage, setFusionImage }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAIShowcase(){
  const v = useContext(Ctx);
  if(!v) throw new Error('useAIShowcase must be used inside AIShowcaseProvider');
  return v;
}
