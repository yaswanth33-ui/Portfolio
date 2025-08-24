"use client";
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { skillDomains, skillTabs } from '../../config/skills';

const circleVariants = {
  initial: { strokeDashoffset: 100 },
  animate: (p: number) => ({ strokeDashoffset: 100 - p, transition: { duration: 1, ease: 'easeOut' } })
};

export default function Skills(){
  const [active, setActive] = useState<(typeof skillTabs)[number]>('Programming');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'level'|'name'|'group'>('level');
  const [mode, setMode] = useState<'bars'|'compact'>('bars');
  const domain = skillDomains.find(d => d.key === active)!;

  const filtered = useMemo(()=>{
    let items = [...domain.items];
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(i => i.name.toLowerCase().includes(q) || i.group.toLowerCase().includes(q));
    }
    items.sort((a,b)=>{
      if (sort==='level') return b.level - a.level;
      if (sort==='name') return a.name.localeCompare(b.name);
      return a.group.localeCompare(b.group) || b.level - a.level;
    });
    return items;
  },[domain.items, search, sort]);

  const grouped = useMemo(()=>{
    return filtered.reduce<Record<string, typeof filtered>>( (acc, s)=>{ (acc[s.group] ||= []).push(s); return acc; }, {} );
  },[filtered]);

  const avg = filtered.length ? Math.round(filtered.reduce((a,b)=> a + b.level,0)/filtered.length) : 0;
  const maxSkill = filtered[0] || null;
  const count = filtered.length;
  const median = (()=>{ if(!filtered.length) return 0; const arr=[...filtered].map(s=>s.level).sort((a,b)=>a-b); const mid=Math.floor(arr.length/2); return arr.length%2? arr[mid]: Math.round((arr[mid-1]+arr[mid])/2);})();

  return (
  <section id="skills" className="py-32 relative scroll-mt-24">
      <div className="absolute inset-0 opacity-[0.15] pointer-events-none bg-[radial-gradient(circle_at_25%_30%,#00f5ff22,transparent_60%),radial-gradient(circle_at_80%_70%,#ff3cbf22,transparent_55%)]" />
      <div className="max-w-7xl mx-auto px-6 relative">
        <div className="flex flex-col gap-8 mb-14">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h2 className="text-4xl font-bold neon-text mb-2 animate-shimmer-text">Skills Matrix</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {skillTabs.map(t => (
                <button key={t} onClick={()=>setActive(t)} className={`px-4 py-2 rounded-full text-xs font-mono tracking-wide border transition relative overflow-hidden ${active===t ? 'bg-gradient-to-r from-neon-cyan to-neon-pink text-black font-semibold border-transparent shadow-lg' : 'border-white/15 text-gray-300 hover:border-neon-cyan/60'}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
            <div className="flex flex-wrap gap-3 items-center">
              <span className="text-[11px] font-mono text-gray-500 uppercase tracking-wider">View:</span>
              <Toggle active={mode==='bars'} onClick={()=>setMode('bars')}>Bars</Toggle>
              <Toggle active={mode==='compact'} onClick={()=>setMode('compact')}>Compact</Toggle>
              <span className="h-5 w-px bg-white/10" />
              <span className="text-[11px] font-mono text-gray-500 uppercase tracking-wider">Sort:</span>
              <Toggle active={sort==='level'} onClick={()=>setSort('level')}>Level</Toggle>
              <Toggle active={sort==='name'} onClick={()=>setSort('name')}>Name</Toggle>
              <Toggle active={sort==='group'} onClick={()=>setSort('group')}>Group</Toggle>
            </div>
            <div className="w-full lg:w-72">
              <div className="animated-input-border block">
                <div className="field-inner flex items-center gap-2 px-3 py-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" className="text-gray-500"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l4.5 4.49L20 18.5l-4.5-4.5Zm-6 0A4.5 4.5 0 1 1 14 9.5 4.505 4.505 0 0 1 9.5 14Z"/></svg>
                  <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search skill / group" className="bg-transparent flex-1 text-sm placeholder-gray-500/60 focus:outline-none" />
                  {search && <button type="button" onClick={()=>setSearch('')} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-gray-400">✕</button>}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="grid lg:grid-cols-4 gap-12">
          <div className="lg:col-span-1 space-y-6">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm flex flex-col items-center justify-center">
              <div className="w-full flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white tracking-wide">Domain Summary</h3>
                <span className="text-[10px] px-2 py-1 rounded bg-neon-cyan/20 text-neon-cyan font-mono">{domain.label}</span>
              </div>
              <div className="relative w-44 h-44">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="16" stroke="currentColor" strokeWidth="3.5" className="text-white/10 fill-none" />
                  <motion.circle cx="18" cy="18" r="16" strokeWidth="3.5" stroke="url(#grad-skills)" fill="none" strokeDasharray="100" variants={circleVariants} initial="initial" animate="animate" custom={avg} />
                  <defs>
                    <linearGradient id="grad-skills" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0%" stopColor="#00f5ff" />
                      <stop offset="100%" stopColor="#ff3cbf" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold neon-text leading-none">{avg}</div>
                    <div className="text-[10px] tracking-wide font-mono text-gray-400 mt-1">AVG%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div key={active+mode+sort+search} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.35 }} className="space-y-10">
                {Object.entries(grouped).map(([groupName, skills])=> (
                  <div key={groupName} className="space-y-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-sm font-semibold tracking-wide text-neon-cyan/90 uppercase">{groupName}</h3>
                      <div className="h-px flex-1 bg-gradient-to-r from-neon-cyan/40 via-neon-pink/30 to-transparent" />
                      <span className="text-[10px] font-mono text-gray-500">{skills.length}</span>
                    </div>
                    {mode==='bars' ? (
                      <div className="grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                        {skills.map(skill => (
                          <SkillCard key={skill.name} skill={skill} />
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-3">
                        {skills.map(skill => (
                          <SkillChip key={skill.name} skill={skill} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {filtered.length===0 && <div className="text-xs text-gray-500 font-mono tracking-wide">No skills match that filter.</div>}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Toggle({ active, children, onClick }: { active:boolean; children:React.ReactNode; onClick:()=>void }){
  return (
    <button onClick={onClick} className={`px-3 py-1.5 rounded-md text-[10px] font-mono tracking-wide border transition relative overflow-hidden ${active? 'bg-gradient-to-r from-neon-cyan to-neon-pink text-black border-transparent shadow':'border-white/15 text-gray-300 hover:border-neon-cyan/60'}`}>
      {children}
    </button>
  );
}

interface Skill { name:string; level:number; group:string }

function SkillCard({ skill }: { skill: Skill }) {
  return (
    <motion.div initial={{ opacity:0, scale:0.9 }} whileInView={{ opacity:1, scale:1 }} viewport={{ once:true }} transition={{ duration:0.45 }} className="group p-4 rounded-xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 hover:border-neon-cyan/60 relative overflow-hidden animated-border hover-elevate">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-[radial-gradient(circle_at_30%_20%,#00f5ff22,transparent_60%)]" />
      <div className="relative flex items-start justify-between mb-3">
        <div>
          <h4 className="text-sm font-semibold text-white">{skill.name}</h4>
          <div className="mt-1 text-[10px] text-neon-cyan/70 font-mono tracking-wide">{skill.group}</div>
        </div>
        <MiniGauge value={skill.level} />
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <motion.div className="h-full bg-gradient-to-r from-neon-cyan via-neon-pink to-neon-purple" initial={{ width:0 }} whileInView={{ width:`${skill.level}%` }} viewport={{ once:true }} transition={{ duration:0.9, ease:'easeOut' }} />
      </div>
    </motion.div>
  );
}

function SkillChip({ skill }: { skill: Skill }) {
  return (
    <motion.span initial={{ opacity:0, y:4 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.35 }} className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 hover:border-neon-cyan/60 text-[11px] font-mono text-gray-200 animated-border">
      <span className="text-white/90">{skill.name}</span>
      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gradient-to-r from-neon-cyan/30 to-neon-pink/30 text-neon-cyan/80 font-semibold tracking-wider">{skill.level}%</span>
    </motion.span>
  );
}

function MiniGauge({ value }:{ value:number }){
  const circumference = 2 * Math.PI * 14;
  const offset = circumference - (value/100)*circumference;
  return (
    <svg viewBox="0 0 40 40" className="w-10 h-10 -rotate-90 drop-shadow">
      <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="3" className="text-white/10 fill-none" />
      <circle cx="20" cy="20" r="14" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" stroke="url(#gaugeGrad)" strokeDasharray={circumference} strokeDashoffset={offset} className="transition-[stroke-dashoffset] duration-700 ease-out" />
      <defs>
        <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00f5ff" />
          <stop offset="100%" stopColor="#ff3cbf" />
        </linearGradient>
      </defs>
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" className="rotate-90 fill-neon-cyan text-[8px] font-semibold" style={{ transform:'rotate(90deg)' }}>{value}</text>
    </svg>
  );
}
