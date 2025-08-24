"use client";
import { motion } from 'framer-motion';
import { certifications } from '../../config/certifications';
import { useInViewOnce } from '../animations/motion';

export default function Certifications() {
  const { ref, inView } = useInViewOnce(0.15);
  return (
    <section id="certifications" ref={ref} className="py-20 relative">
      <div className="max-w-6xl mx-auto px-6">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-4xl font-bold mb-10 tracking-tight shimmer-text inline-block bg-clip-text text-transparent bg-gradient-to-r from-emerald-300 via-cyan-300 to-blue-400"
        >
          Certifications
        </motion.h2>
        <div className="grid md:grid-cols-2 gap-6">
          {certifications.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: 0.08 * i }}
              className="group relative rounded-xl border border-cyan-500/20 bg-gradient-to-br from-slate-900/60 to-slate-800/40 backdrop-blur p-5 overflow-hidden hover:shadow-xl hover:shadow-cyan-500/10 animated-border"
            >
              <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent" />
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-semibold text-lg text-cyan-200 tracking-tight leading-snug">
                  {c.title}
                </h3>
                {c.issuer && (
                  <span className="px-2 py-1 text-[10px] uppercase font-medium rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    {c.issuer}
                  </span>
                )}
              </div>
              {c.blurb && (
                <p className="mt-3 text-sm text-slate-300/80 leading-relaxed">
                  {c.blurb}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium">
                {c.date && (
                  <span className="px-2 py-1 rounded bg-slate-700/40 border border-slate-600/40 text-slate-300">{c.date}</span>
                )}
                {c.credentialId && (
                  <span className="px-2 py-1 rounded bg-slate-700/40 border border-slate-600/40 text-slate-300">ID: {c.credentialId}</span>
                )}
                {c.url && (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2 py-1 rounded bg-cyan-600/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-600/30 transition-colors"
                  >
                    Verify
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
