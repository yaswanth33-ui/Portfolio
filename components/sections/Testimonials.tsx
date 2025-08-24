"use client";
import { motion } from 'framer-motion';
import { useInViewOnce, fadeInUp, fadeItem, staggerParent } from '../animations/motion';
import { useEffect, useState } from 'react';

const testimonials = [
  { name: 'Professor A. Mentor', text: 'Demonstrates rare depth in both theory and practical delivery of AI systems.' },
  { name: 'Dr. Vision', text: 'Brings a product mindset to research problems—turns models into impact.' },
  { name: 'AI Generated', text: 'An engineer who treats AI not just as code, but as a medium of intelligence augmentation.' }
];

export default function Testimonials() {
  const { ref, inView } = useInViewOnce(0.15);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onUnlock = () => setVisible(true);
    const onLock = () => setVisible(false);
    window.addEventListener('showcase:unlocked', onUnlock as EventListener);
    window.addEventListener('showcase:locked', onLock as EventListener);
    return () => {
      window.removeEventListener('showcase:unlocked', onUnlock as EventListener);
      window.removeEventListener('showcase:locked', onLock as EventListener);
    };
  }, []);

  if (!visible) return null;

  return (
    <section ref={ref} id="testimonials" className="py-28 bg-black/60">
      <div className="max-w-6xl mx-auto px-6">
        <motion.h2 variants={fadeInUp} initial="hidden" animate={inView ? 'show' : 'hidden'} className="text-3xl font-bold mb-10 neon-text animate-shimmer-text">Testimonials</motion.h2>
        <motion.div variants={staggerParent(0.15)} initial="hidden" animate={inView ? 'show' : 'hidden'} className="grid md:grid-cols-3 gap-8">
          {testimonials.map(t => (
            <motion.div variants={fadeItem} key={t.name} className="p-5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-neon-pink transition animated-border hover-elevate">
              <p className="text-xs text-gray-300 leading-relaxed mb-3">“{t.text}”</p>
              <div className="text-[11px] font-mono text-neon-cyan">— {t.name}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

