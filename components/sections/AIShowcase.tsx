"use client";
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useInViewOnce, fadeInUp } from '../animations/motion';
import { AIShowcaseProvider, DemoKey } from '../ai/AIShowcaseContext';
import { SentimentDemo, ImageGenDemo, SummarizeDemo, TextGenDemo, SimilarityDemo, VisionQADemo, Text3DDemo, Fusion3DDemo } from '../ai/DemoImports';
import { AnimatePresence, motion as m } from 'framer-motion';

export default function AIShowcase(){
  return (
    <AIShowcaseProvider>
      <ShowcaseInner />
    </AIShowcaseProvider>
  );
}

function ShowcaseInner(){
  const [active, setActive] = useState<DemoKey>('sentiment');
  const { ref, inView } = useInViewOnce(0.2);

  // keyboard shortcuts
  useEffect(()=>{
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, DemoKey> = { '1':'sentiment','2':'image','3':'summarize','4':'text3d','5':'image3d','6':'textgen','7':'similarity','8':'visionqa' };
      if(map[e.key]) setActive(map[e.key]);
    };
    window.addEventListener('keydown', onKey); return ()=>window.removeEventListener('keydown', onKey);
  },[]);

  const panels: Record<DemoKey, JSX.Element> = {
    sentiment: <SentimentDemo />,
    image: <ImageGenDemo />,
    summarize: <SummarizeDemo />,
    text3d: <Text3DDemo />,
    image3d: <Fusion3DDemo />,
    textgen: <TextGenDemo />,
    similarity: <SimilarityDemo />,
    visionqa: <VisionQADemo />
  };

  return (
    <section ref={ref} id="showcase" className="relative py-32 bg-black/70 scroll-mt-24 overflow-hidden">
      {/* Decorative background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(circle_at_center,white,transparent_70%)]">
        <div className="absolute inset-0 bg-[linear-gradient(120deg,#0d0d16,#06060a,#0d0d16)]" />
        <div className="absolute inset-0 opacity-[0.15] bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.05)_0_3px,transparent_3px_12px)]" />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-neon-pink/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-neon-cyan/10 blur-3xl" />
      </div>
      <div className="relative max-w-7xl mx-auto px-6">
        <motion.h2 variants={fadeInUp} initial="hidden" animate={inView? 'show':'hidden'} className="text-3xl font-bold mb-3 neon-text animate-shimmer-text tracking-tight">AI Showcase</motion.h2>
        <motion.p variants={fadeInUp} initial="hidden" animate={inView? 'show':'hidden'} className="text-gray-300 text-sm mb-10 max-w-2xl">Explore multi‑modal mini demos. Press 1–8 or use the navigation. Components load lazily for performance.</motion.p>
        <div className="flex flex-col lg:flex-row gap-10">
          <Nav active={active} onChange={setActive} />
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <m.div key={active} initial={{opacity:0, y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.28, ease:[0.33,0.33,0.26,0.99]}} role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} className="space-y-8">
                {panels[active]}
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Nav({ active, onChange }: { active: DemoKey; onChange:(d:DemoKey)=>void }){
  const items: { key: DemoKey; label: string; desc: string; }[] = [
    { key:'sentiment', label:'Sentiment', desc:'Score short text' },
    { key:'image', label:'Image Gen', desc:'Prompt → image' },
    { key:'summarize', label:'Summarize', desc:'Condense text' },
    { key:'text3d', label:'Text → 3D', desc:'Procedural 3D' },
    { key:'image3d', label:'Image → 3D', desc:'Texture mapping' },
    { key:'textgen', label:'Text Gen', desc:'LLM output' },
    { key:'similarity', label:'Similarity', desc:'Compare texts' },
    { key:'visionqa', label:'Vision QA', desc:'Ask image' },
  ];
  return (
    <nav className="lg:w-64 flex-shrink-0" aria-label="AI demo navigation">
      <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-3" role="tablist">
        {items.map((it,i)=>{
          const selected = active===it.key;
          return (
            <li key={it.key} className="relative">
              <button id={`tab-${it.key}`} role="tab" aria-selected={selected} aria-controls={`panel-${it.key}`} onClick={()=>onChange(it.key)} className={`group w-full text-left px-4 py-3 rounded-xl border text-sm transition relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-neon-cyan/70 focus:ring-offset-2 focus:ring-offset-black ${selected? 'border-neon-pink/60 bg-gradient-to-r from-neon-pink/90 to-neon-cyan/90 text-black shadow-lg':'border-white/10 bg-white/[0.045] hover:border-neon-cyan/60 hover:bg-white/[0.075] text-gray-200'}`}> 
                <span className="block font-semibold tracking-wide mb-0.5">{i+1}. {it.label}</span>
                <span className="block text-[11px] text-white/60 leading-snug">{it.desc}</span>
                {selected && <span className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.25),transparent_65%)]" />}
                {selected && <span className="absolute -left-px top-0 h-full w-1 rounded-bl rounded-tl bg-gradient-to-b from-neon-pink to-neon-cyan" aria-hidden />}          
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 hidden lg:block text-[10px] text-white/40 leading-relaxed">
        <p className="mb-1 font-semibold text-white/50">Shortcuts</p>
        <p>Press keys 1–8 to switch demos instantly.</p>
      </div>
    </nav>
  );
}
// end
