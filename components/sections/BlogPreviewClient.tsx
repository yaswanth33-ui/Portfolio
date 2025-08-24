"use client";
import { motion } from 'framer-motion';
import { useInViewOnce, fadeInUp, fadeItem, staggerParent } from '../animations/motion';

interface PostMeta { title: string; excerpt: string; slug: string }

export default function BlogPreviewClient({ posts }: { posts: PostMeta[] }) {
  const { ref, inView } = useInViewOnce(0.2);
  return (
    <section ref={ref} id="blog" className="py-28 scroll-mt-24">
      <div className="max-w-5xl mx-auto px-6">
  <motion.h2 variants={fadeInUp} initial="hidden" animate={inView ? 'show' : 'hidden'} className="text-3xl font-bold mb-10 neon-text animate-shimmer-text">Insights</motion.h2>
        <motion.div variants={staggerParent(0.15)} initial="hidden" animate={inView ? 'show' : 'hidden'} className="grid md:grid-cols-3 gap-8">
          {posts.length === 0 && <motion.p variants={fadeItem} className="text-sm text-gray-400">Coming soon — essays on LLM alignment, trustworthy AI & more.</motion.p>}
          {posts.map(p => (
            <motion.article variants={fadeItem} key={p.slug} className="p-5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-neon-cyan transition">
              <h3 className="font-semibold text-white mb-2 text-sm">{p.title}</h3>
              <p className="text-xs text-gray-400 leading-relaxed">{p.excerpt}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}