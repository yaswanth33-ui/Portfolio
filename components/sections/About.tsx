"use client";
import { personal } from '../../config/personal';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const container = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } }
};
const staggerList = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } }
};
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

export default function About() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 });
  return (
    <section ref={ref} id="about" className="py-24 relative scroll-mt-24">
      <div className="absolute inset-0 opacity-[0.12] pointer-events-none bg-[radial-gradient(circle_at_25%_25%,#7a5cff33,transparent_55%),radial-gradient(circle_at_80%_70%,#00f5ff33,transparent_55%)]" />
      <motion.div variants={container} initial="hidden" animate={inView ? 'show' : 'hidden'} className="max-w-7xl mx-auto px-6 relative">
        {/* Heading */}
        <header className="mb-12 flex flex-col gap-3">
          <h2 className="text-4xl md:text-5xl font-bold leading-tight">
            <span className="neon-text animate-shimmer-text">{personal.name}</span>
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-neon-cyan text-base md:text-lg font-mono tracking-wide">{personal.role}</span>
            <span className="text-gray-400 text-lg font-light">Bridging data rigor with human‑centric AI design.</span>
          </div>
        </header>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12 items-start">
          {/* Left / Narrative */}
          <motion.div variants={staggerList} initial="hidden" animate={inView ? 'show' : 'hidden'} className="md:col-span-2 space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <motion.div variants={item} className="p-5 rounded-xl bg-white/5 border border-white/10 hover:border-neon-cyan/40 transition group animated-border hover-elevate">
                <h3 className="font-mono text-[10px] tracking-[0.3em] text-neon-cyan mb-3">OBJECTIVE</h3>
                <p className="text-gray-300 text-sm leading-relaxed">Results‑driven ML Engineer converting experimental vision / NLP prototypes into reliable, explainable and continuously improving services.</p>
              </motion.div>
              <motion.div variants={item} className="p-5 rounded-xl bg-white/5 border border-white/10 hover:border-neon-pink/40 transition group animated-border hover-elevate">
                <h3 className="font-mono text-[10px] tracking-[0.3em] text-neon-pink mb-3">FOCUS</h3>
                <p className="text-gray-300 text-sm leading-relaxed">Medical CV (detection + interpretability), sentiment & tabular modeling, agentic EDA, lean MLOps (data integrity → deploy → monitor).</p>
              </motion.div>
            </div>

            <motion.div variants={item} className="p-6 rounded-xl bg-gradient-to-br from-white/[0.05] to-white/[0.015] border border-white/10 animated-border hover-elevate">
              <h3 className="font-mono text-[10px] tracking-[0.35em] text-neon-purple mb-3">PROFESSIONAL SUMMARY</h3>
              <p className="text-gray-300 text-sm leading-relaxed md:text-[15px] md:leading-relaxed">
                I build end‑to‑end AI solutions spanning medical computer vision (brain tumor, kidney stone & blood cell detection with Grad‑CAM interpretability), sentiment & text intelligence, and tabular predictive modeling (engagement / workforce). I design agentic exploratory data analysis workflows and apply pragmatic MLOps: data quality discipline, reproducible experiment structure, lean deployment (FastAPI + Docker) and early drift / performance monitoring. My priority: trustworthy, explainable models that deliver measurable value.
              </p>
            </motion.div>

            <motion.div variants={item}>
              <h4 className="font-mono text-[10px] tracking-[0.35em] text-neon-purple mb-4">HIGHLIGHTS</h4>
              <motion.ul variants={staggerList} className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-[13px] text-gray-300">
                {[
                  '3+ medical CV pipelines (tumor / kidney / blood) with Grad‑CAM overlays.',
                  'Sentiment + engagement modeling with SHAP explainability track.',
                  'Agentic EDA assistant automating visual & statistical exploration.',
                  'Embedding & retrieval experimentation for richer text insight.',
                  'Data acquisition & automation tools (scraping + productivity).',
                  'Reproducible ML: modular experiments, versioning, early monitoring.'
                ].map(text => (
                  <motion.li variants={item} key={text} className="flex gap-2"><span className="text-neon-pink">▹</span><span>{text}</span></motion.li>
                ))}
              </motion.ul>
            </motion.div>

      <motion.div variants={staggerList} initial="hidden" animate={inView ? 'show' : 'hidden'} className="flex flex-wrap gap-2">
              {['Computer Vision','Explainability','MLOps','LLM Prompting','Data Pipelines','Deployment','Healthcare AI','Agent Systems'].map(k => (
        <motion.span variants={item} key={k} className="text-[10px] px-2.5 py-1 rounded-full bg-white/5 border border-white/10 hover:border-neon-cyan/60 transition text-gray-300 font-mono tracking-wide tag-chip">{k}</motion.span>
              ))}
            </motion.div>
          </motion.div>

          {/* Right / Compact Metrics */}
          <aside className="space-y-5">
            <motion.div variants={item} initial="hidden" animate={inView ? 'show' : 'hidden'} className="p-5 rounded-2xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/10 backdrop-blur-sm animated-border">
              <h3 className="font-semibold text-xs mb-4 tracking-wide text-gray-200">Snapshot</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Vision', value: '3+ Pipelines' },
                  { label: 'Detection', value: 'YOLOv5/v8' },
                  { label: 'Explain', value: 'Grad-CAM / SHAP' },
                  { label: 'Serving', value: 'FastAPI · Docker' }
                ].map(b => (
                  <motion.div variants={item} key={b.label} className="rounded-lg p-3 bg-white/5 border border-white/10 text-center">
                    <div className="text-[9px] uppercase tracking-[0.2em] text-gray-400 mb-1">{b.label}</div>
                    <div className="text-neon-cyan text-xs font-semibold">{b.value}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            <motion.div variants={item} initial="hidden" animate={inView ? 'show' : 'hidden'} className="p-5 rounded-xl bg-black/60 border border-white/10 animated-border">
              <p className="text-[11px] text-gray-400 leading-relaxed">Exploring structured + unstructured fusion & lightweight retrieval‑augmented agents.</p>
            </motion.div>
          </aside>
        </div>
      </motion.div>
    </section>
  );
}
