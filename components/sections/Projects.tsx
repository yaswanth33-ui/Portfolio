"use client";
import { motion } from 'framer-motion';
import { useInViewOnce, fadeInUp, staggerParent, fadeItem } from '../animations/motion';

interface Project {
  title: string;
  description: string;
  tags: string[];
  repo?: string;
  demo?: string;
}

const projects: Project[] = [
  {
    title: 'Brain Tumor Detection',
    description: 'Deep learning (likely CNN) pipeline for MRI brain tumor classification; candidate for adding Grad-CAM and ONNX/WebGPU deployment for interpretability.',
    tags: ['Medical AI', 'CNN', 'MRI'],
    repo: 'https://github.com/yaswanth33-ui/BrainTumorDetection'
  },
  {
    title: 'Kidney Stone Detection (YOLOv8s)',
    description: 'Object detection system using YOLOv8s to localize kidney stones in imaging; could extend with active learning & edge inference.',
    tags: ['YOLOv8', 'Detection', 'Healthcare'],
    repo: 'https://github.com/yaswanth33-ui/KidneyStoneDetection'
  },
  {
    title: 'Blood Cell Detection (YOLOv5m)',
    description: 'Cell detection & classification using YOLOv5m; foundation for quantitative hematology dashboards & anomaly flagging.',
    tags: ['YOLOv5', 'Computer Vision'],
    repo: 'https://github.com/yaswanth33-ui/BloodCellDetection'
  },
  {
    title: 'Workforce Engagement Prediction',
    description: 'ML model predicting employee engagement from multi-factor inputs (behavioral + performance) — potential for SHAP-based explainability.',
    tags: ['Tabular ML', 'Explainability'],
    repo: 'https://github.com/yaswanth33-ui/WorkForceEngagementPrediction'
  },
  {
    title: 'Boat 350 Sentiment Analysis',
    description: 'NLP sentiment pipeline for product reviews; could evolve into retrieval-augmented aspect sentiment system.',
    tags: ['NLP', 'Sentiment'],
    repo: 'https://github.com/yaswanth33-ui/Boat350SentimentAnalysis'
  },
  {
    title: 'EDA Agent',
    description: 'Web-based AI-driven exploratory data analysis assistant combining visualization & statistical insight generation.',
    tags: ['Agent', 'Data Viz', 'Automation'],
    repo: 'https://github.com/yaswanth33-ui/EDAagent'
  },
  {
    title: 'Reality Note (AI-Ready Notes App)',
    description: 'Modern notes & task management app — good candidate to integrate embeddings & semantic search for knowledge augmentation.',
    tags: ['Productivity', 'Full Stack'],
    repo: 'https://github.com/yaswanth33-ui/RealityNote'
  },
  {
    title: 'MutualScrape',
    description: 'Python scraping utility; could be extended with async concurrency + LLM-based data normalization.',
    tags: ['Data Engineering', 'Automation'],
    repo: 'https://github.com/yaswanth33-ui/MutualScrape'
  }
];

export default function Projects() {
  const { ref, inView } = useInViewOnce(0.2);
  return (
    <section ref={ref} id="projects" className="py-28 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-6">
  <motion.h2 variants={fadeInUp} initial="hidden" animate={inView ? 'show' : 'hidden'} className="text-3xl font-bold mb-10 neon-text animate-shimmer-text">Featured Projects</motion.h2>
        <motion.div variants={staggerParent(0.15)} initial="hidden" animate={inView ? 'show' : 'hidden'} className="grid md:grid-cols-3 gap-8">
          {projects.map(p => (
      <motion.div variants={fadeItem} key={p.title} className="relative p-6 rounded-xl bg-white/[0.03] border border-white/10 hover:border-neon-pink transition card-glow flex flex-col animated-border hover-elevate">
              <h3 className="font-semibold text-lg mb-2 text-white">{p.title}</h3>
              <p className="text-xs text-gray-300 flex-1 leading-relaxed">{p.description}</p>
              <div className="flex flex-wrap gap-2 mt-4">
        {p.tags.map(t => <span key={t} className="px-2 py-1 bg-neon-purple/20 text-neon-purple text-[10px] rounded uppercase tracking-wide tag-chip">{t}</span>)}
              </div>
              <div className="mt-5 flex gap-4 text-[11px] font-medium">
        {p.repo && <a href={p.repo} className="text-neon-cyan link-underline">Code</a>}
        {p.demo && <a href={p.demo} className="text-neon-pink link-underline">Demo</a>}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

