"use client";
import { motion, AnimatePresence } from 'framer-motion';
import { useInViewOnce, fadeInUp, fadeItem, staggerParent } from '../animations/motion';
import { experienceTimeline } from '../../config/experience';
import React, { useMemo, useState } from 'react';

// Highlight metrics / numbers / percentages inside achievement copy
function highlightMetrics(text: string){
  return text.split(/([+~]?\d+(?:\.\d+)?%?)/g).filter(Boolean).map((seg, i) => {
    const isNum = /[\d%]/.test(seg) && /^([+~]?\d+(?:\.\d+)?%?)$/.test(seg.trim());
    return isNum ? (
      <span key={i} className="text-neon-cyan font-semibold">{seg}</span>
    ) : <React.Fragment key={i}>{seg}</React.Fragment>;
  });
}

export default function Experience() {
  const { ref, inView } = useInViewOnce(0.2);
  const [mode, setMode] = useState<'timeline'|'cards'>('timeline');

  // Collect global metrics (unique numeric tokens) across achievements
  const globalMetrics = useMemo(()=>{
    const set = new Set<string>();
    experienceTimeline.forEach(e => e.achievements.forEach(a => {
      (a.match(/([+~]?\d+(?:\.\d+)?%?)/g) || []).forEach(m => set.add(m));
    }));
    return Array.from(set).slice(0,8); // cap to avoid clutter
  },[]);

  return (
    <section ref={ref} id="experience" className="py-32 relative scroll-mt-24 bg-black/60">
      <div className="absolute inset-0 opacity-[0.10] pointer-events-none bg-[radial-gradient(circle_at_15%_20%,#00f5ff22,transparent_60%),radial-gradient(circle_at_85%_80%,#ff3cbf22,transparent_55%)]" />
      <div className="max-w-6xl mx-auto px-6 relative">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <motion.h2 variants={fadeInUp} initial="hidden" animate={inView ? 'show' : 'hidden'} className="text-3xl md:text-4xl font-bold neon-text animate-shimmer-text mb-4">Experience & Achievements</motion.h2>
            <motion.p variants={fadeInUp} initial="hidden" animate={inView ? 'show' : 'hidden'} className="text-sm text-gray-400 max-w-xl leading-relaxed font-mono tracking-wide">
              Roles, scope & measurable outcomes. Toggle views for your preferred scan pattern.
            </motion.p>
          </div>
          <div className="flex items-center gap-2 self-start">
            <ModeToggle active={mode==='timeline'} onClick={()=>setMode('timeline')}>Timeline</ModeToggle>
            <ModeToggle active={mode==='cards'} onClick={()=>setMode('cards')}>Cards</ModeToggle>
          </div>
        </div>
        {globalMetrics.length>0 && (
          <div className="flex flex-wrap gap-2 mb-12">
            {globalMetrics.map(m => (
              <span key={m} className="px-2 py-1 rounded-md bg-gradient-to-r from-neon-cyan/15 to-neon-pink/15 border border-white/10 text-[10px] font-mono tracking-wide text-neon-cyan">
                {m}
              </span>
            ))}
          </div>
        )}
        <AnimatePresence mode="wait">
          {mode==='timeline' ? (
            <motion.ol
              key="timeline"
              initial={{ opacity:0, y:8 }}
              animate={{ opacity:1, y:0 }}
              exit={{ opacity:0, y:-8 }}
              transition={{ duration:0.35 }}
              className="relative pl-10 space-y-12"
            >
              <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-neon-cyan via-neon-pink to-neon-purple" />
              {experienceTimeline.map((item, idx) => (
                <motion.li key={item.role+item.period} variants={fadeItem} className="relative group pl-6 focus:outline-none" tabIndex={0}>
                  <div className="absolute left-0 top-2 -translate-x-1/2 w-9 h-9 rounded-full flex items-center justify-center bg-black/70 border border-white/10 shadow-[0_0_0_2px_#09090b] overflow-hidden ring-0 group-focus:ring-2 group-focus:ring-neon-cyan/60 transition">
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-neon-cyan/30 to-neon-pink/30" />
                    <span className="text-[10px] font-mono text-neon-cyan">{idx+1}</span>
                  </div>
                  <ExperienceCard item={item} inView={inView} />
                </motion.li>
              ))}
            </motion.ol>
          ) : (
            <motion.div
              key="cards"
              initial={{ opacity:0, y:8 }}
              animate={{ opacity:1, y:0 }}
              exit={{ opacity:0, y:-8 }}
              transition={{ duration:0.35 }}
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {experienceTimeline.map(item => (
                <ExperienceCard key={item.role+item.period} item={item} inView={inView} compact />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function ModeToggle({ active, children, onClick }: { active:boolean; children:React.ReactNode; onClick:()=>void }){
  return (
    <button
      onClick={onClick}
      className={`relative px-4 py-2 rounded-full text-[11px] font-mono tracking-wide border transition overflow-hidden ${active? 'bg-gradient-to-r from-neon-cyan to-neon-pink text-black border-transparent shadow':'border-white/15 text-gray-300 hover:border-neon-cyan/60'}`}
    >
      {children}
    </button>
  );
}

interface CardProps { item: typeof experienceTimeline[number]; inView:boolean; compact?:boolean }
function ExperienceCard({ item, inView, compact }: CardProps){
  return (
    <motion.article
      variants={fadeItem}
      className={`relative rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] backdrop-blur-sm border border-white/10 hover:border-neon-cyan/50 transition shadow-sm hover:shadow-neon-cyan/20 animated-border hover-elevate p-6 ${compact? 'pl-6':''}`}
    >
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <h3 className="text-base font-semibold text-white leading-tight flex items-center gap-2">
          {item.role}
          <span className="text-neon-cyan text-sm font-normal">@ {item.org}</span>
        </h3>
        {item.location && (
          <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono tracking-wide text-gray-400 uppercase">{item.location}</span>
        )}
        <span className="px-2 py-1 rounded-md bg-gradient-to-r from-neon-cyan/20 to-neon-pink/20 border border-white/10 text-[10px] font-mono tracking-wide text-neon-cyan uppercase ml-auto">
          {item.period}
        </span>
      </div>
      <p className="text-xs text-gray-300 leading-relaxed mb-4 max-w-2xl">
        {item.summary}
      </p>
      <ul className="space-y-2 mb-4">
        {item.achievements.map((a, i) => (
          <motion.li
            key={a}
            initial={{ opacity:0, x: -12 }}
            animate={inView ? { opacity:1, x:0 } : {}}
            transition={{ duration:0.45, delay: 0.1 + i * 0.05 }}
            className="flex gap-2 text-[11px] text-gray-400 leading-relaxed"
          >
            <span className="text-neon-pink relative top-[1px]">▹</span>
            <span>{highlightMetrics(a)}</span>
          </motion.li>
        ))}
      </ul>
      {item.badges && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
          {item.badges.map(b => (
            <span
              key={b}
              className="px-2 py-1 rounded-full bg-gradient-to-r from-neon-cyan/15 to-neon-pink/15 border border-white/10 text-[10px] font-mono tracking-wide text-neon-cyan uppercase"
            >
              {b}
            </span>
          ))}
        </div>
      )}
    </motion.article>
  );
}

