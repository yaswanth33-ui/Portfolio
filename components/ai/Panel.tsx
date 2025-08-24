"use client";
import React from 'react';
import { motion } from 'framer-motion';

export const Panel: React.FC<React.PropsWithChildren<{ title: string; subtitle?: string; actions?: React.ReactNode; className?: string; }>> = ({ title, subtitle, actions, className, children }) => {
  return (
    <motion.div layout className={`rounded-2xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 backdrop-blur-sm shadow-lg overflow-hidden ${className||''}`}> 
      <div className="px-5 py-3 border-b border-white/10 flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold tracking-wide text-white/90 truncate">{title}</h3>
          {subtitle && <p className="text-[11px] text-white/50 mt-0.5 leading-snug line-clamp-2">{subtitle}</p>}
        </div>
        {actions && <div className="flex-shrink-0 flex items-center gap-2">{actions}</div>}
      </div>
      <div className="p-5 space-y-4">
        {children}
      </div>
    </motion.div>
  );
};
