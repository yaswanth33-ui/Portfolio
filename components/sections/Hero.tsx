"use client";
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { personal } from '../../config/personal';

const words = ['AI Engineer', 'ML Innovator', 'Data Visionary', 'Model Architect'];

export default function Hero() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex(i => (i + 1) % words.length), 2500);
    return () => clearInterval(id);
  }, []);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });
  return (
    <section ref={ref} className="relative overflow-hidden pt-32 pb-28" id="hero">
      <div className="absolute inset-0 opacity-40">
        <div className="w-[1600px] h-[1600px] bg-gradient-to-tr from-neon-pink/20 via-neon-purple/10 to-neon-cyan/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 absolute" />
      </div>
      <div className="max-w-6xl mx-auto px-6 relative">
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, ease: 'easeOut' }} className="text-5xl md:text-7xl font-bold leading-[1.15] animate-fade-in-up pt-4 pb-2">
          <span className="block text-2xl md:text-3xl mb-3 font-mono tracking-widest text-neon-cyan">{personal.name}</span>
          <span className="animate-shimmer-text block" aria-label="Crafting Intelligent Systems">
            {"Crafting Intelligent Systems".split('').map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block will-change-transform color-wave-letter px-[1px]"
                style={{ paddingTop: '6px', paddingBottom: '6px' }}
                initial={{ y: 0 }}
                animate={inView ? { y: [0, -14, 0], transition: { duration: 2.4, repeat: Infinity, delay: i * 0.05, ease: 'easeInOut', repeatDelay: 0.8 } } : {}}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </motion.span>
            ))}
          </span>
          <br />
          <span className="text-gray-400">{personal.tagline}</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.2, duration: 0.55, ease: 'easeOut' }} className="mt-8 max-w-2xl text-lg text-gray-300">
          I build production-grade AI: from deep learning pipelines & generative models to data platforms and model deployment that drives measurable impact.
        </motion.p>
        <motion.div className="mt-10 flex flex-wrap gap-4 items-center" initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.35, duration: 0.6, ease: 'easeOut' }}>
          <a href="#projects" className="px-6 py-3 rounded-md font-medium bg-gradient-to-r from-neon-pink to-neon-cyan text-black shadow-lg hover-elevate link-underline">Explore Projects</a>
          <a href="#contact" className="px-6 py-3 rounded-md font-medium border border-white/20 hover:border-neon-pink transition hover-elevate link-underline">Contact</a>
          <div className="text-sm font-mono text-neon-cyan">{words[index]}</div>
        </motion.div>
      </div>
    </section>
  );
}
