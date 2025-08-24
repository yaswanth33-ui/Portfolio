"use client";
import { useInView } from 'react-intersection-observer';

export const fadeInUp = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
};

export const staggerParent = (delay: number = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: delay } }
});

export const fadeItem = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

export function useInViewOnce(threshold: number = 0.15){
  const opts = useInView({ triggerOnce: true, threshold });
  return opts;
}
