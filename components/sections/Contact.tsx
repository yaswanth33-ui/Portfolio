"use client";
import { personal } from '../../config/personal';
import { motion } from 'framer-motion';
import { useInViewOnce, fadeInUp, fadeItem, staggerParent } from '../animations/motion';

export default function Contact() {
  const { ref, inView } = useInViewOnce(0.2);
  return (
    <section ref={ref} id="contact" className="py-28 scroll-mt-24">
      <div className="max-w-4xl mx-auto px-6">
  <motion.h2 variants={fadeInUp} initial="hidden" animate={inView ? 'show' : 'hidden'} className="text-3xl font-bold mb-6 neon-text animate-shimmer-text">Let’s Build the Future Together</motion.h2>
        <motion.p variants={fadeInUp} initial="hidden" animate={inView ? 'show' : 'hidden'} className="text-gray-300 text-sm mb-8 max-w-2xl">Open to roles in AI/ML engineering, applied research, and platform teams. I value mission-driven environments where ML is shipped responsibly.</motion.p>
        <motion.div variants={staggerParent(0.15)} initial="hidden" animate={inView ? 'show' : 'hidden'} className="grid md:grid-cols-3 gap-8 text-sm mb-14">
          <motion.a variants={fadeItem} href={`mailto:${personal.email}`} className="p-5 rounded-xl bg-white/[0.05] border border-white/10 hover:border-neon-cyan transition block animated-border hover-elevate link-underline">Email →</motion.a>
          <motion.a variants={fadeItem} href={personal.socials.github} target="_blank" rel="noopener" className="p-5 rounded-xl bg-white/[0.05] border border-white/10 hover:border-neon-pink transition block animated-border hover-elevate link-underline">GitHub →</motion.a>
          <motion.a variants={fadeItem} href={personal.socials.linkedin} target="_blank" rel="noopener" className="p-5 rounded-xl bg-white/[0.05] border border-white/10 hover:border-neon-purple transition block animated-border hover-elevate link-underline">LinkedIn →</motion.a>
        </motion.div>

        {/* Contact Form */}
        <ContactForm inView={inView} />
      </div>
    </section>
  );
}

// ---------------- Contact Form Subcomponent ----------------
import React, { useState } from 'react';

function ContactForm({ inView }: { inView: boolean }) {
  const initial = { name: '', email: '', subject: '', message: '' };
  // Captcha numbers
  // Start at 0 to avoid SSR random mismatch; populate after mount
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [mounted, setMounted] = useState(false);

  // Generate numbers only on client after hydration
  React.useEffect(() => {
    setMounted(true);
    setA(Math.floor(Math.random()*9)+1);
    setB(Math.floor(Math.random()*9)+1);
  }, []);
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<'idle'|'sending'|'success'|'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    if (!form.name.trim()) return 'Name required';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return 'Valid email required';
  if (!form.message.trim()) return 'Message required';
  if (!mounted || a === 0 || b === 0) return 'Captcha not ready';
  if (Number(captchaAnswer) !== a + b) return 'Captcha incorrect';
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate();
    if (v) { setError(v); return; }
    setStatus('sending'); setError(null);
    try {
  const res = await fetch('/api/contact', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ ...form, captchaAnswer, captchaExpected: a + b }) });
      if (!res.ok) throw new Error('Request failed');
      setStatus('success');
      setForm(initial);
  setCaptchaAnswer('');
  // regenerate captcha on success
  setA(Math.floor(Math.random()*9)+1);
  setB(Math.floor(Math.random()*9)+1);
      setTimeout(()=> setStatus('idle'), 5000);
    } catch (err:any) {
      setStatus('error');
      setError('Failed to send. Try again later.');
    }
  };

  return (
    <motion.form
      onSubmit={onSubmit}
      variants={fadeInUp}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
      className="animated-border hover-elevate relative rounded-2xl p-8 bg-white/[0.04] border border-white/10 backdrop-blur-sm"
    >
      <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
        <span className="neon-text">Send a Message</span>
        {status === 'sending' && <motion.span className="text-xs text-neon-cyan" animate={{ opacity:[0,1,0] }} transition={{ duration:1.2, repeat:Infinity }}>sending...</motion.span>}
        {status === 'success' && <motion.span className="text-xs text-emerald-400" initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring', stiffness:300 }}>sent ✓</motion.span>}
        {status === 'error' && <motion.span className="text-xs text-red-400" initial={{ scale:0 }} animate={{ scale:1 }}>error ✕</motion.span>}
      </h3>
      <div className="grid md:grid-cols-2 gap-5">
        <Field label="Name" name="name" value={form.name} onChange={onChange} placeholder="Your name" disabled={status==='sending'} />
        <Field label="Email" name="email" type="email" value={form.email} onChange={onChange} placeholder="you@example.com" disabled={status==='sending'} />
      </div>
      <div className="mt-5">
        <Field label="Subject" name="subject" value={form.subject} onChange={onChange} placeholder="(Optional)" disabled={status==='sending'} />
      </div>
      <div className="mt-5">
        <FieldTextArea label="Message" name="message" value={form.message} onChange={onChange} placeholder="Tell me about the challenge..." disabled={status==='sending'} rows={5} />
      </div>
      <div className="mt-6 grid md:grid-cols-3 gap-4 items-end">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium tracking-wide text-gray-400/90 group">
            <span className="mb-1 inline-block group-hover:text-neon-purple transition-colors">Spam Check</span>
            <span className="animated-input-border block">
              <span className="field-inner block px-4 py-3 text-sm text-gray-300">
                <span className="text-gray-400">What is </span>
                {mounted && a>0 && b>0 ? (
                  <>
                    <span className="text-neon-pink font-semibold">{a}</span>
                    <span className="text-gray-400"> + </span>
                    <span className="text-neon-cyan font-semibold">{b}</span>
                    <span className="text-gray-400"> ?</span>
                  </>
                ) : (
                  <span className="text-gray-500 animate-pulse">loading...</span>
                )}
              </span>
            </span>
          </label>
        </div>
        <div>
          <label className="block text-xs font-medium tracking-wide text-gray-400/90 group">
            <span className="mb-1 inline-block group-hover:text-neon-cyan transition-colors">Answer</span>
            <span className="animated-input-border block">
              <span className="field-inner block">
                <input type="number" inputMode="numeric" value={captchaAnswer} onChange={e=> setCaptchaAnswer(e.target.value)} placeholder="?" className="w-full px-4 py-3 text-sm bg-transparent text-gray-200 placeholder-gray-500/60 focus:outline-none" disabled={status==='sending'} />
              </span>
            </span>
          </label>
        </div>
      </div>
      {error && <motion.div initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }} className="mt-4 text-xs text-red-400">{error}</motion.div>}
      <motion.button
        type="submit"
        whileTap={{ scale: 0.95 }}
        disabled={status==='sending'}
        className="mt-8 px-8 py-3 rounded-md font-medium bg-gradient-to-r from-neon-pink via-neon-purple to-neon-cyan text-black shadow-lg disabled:opacity-60 disabled:cursor-not-allowed relative overflow-hidden group"
      >
        <span className="relative z-10">{status==='sending' ? 'Sending...' : status==='success' ? 'Sent!' : 'Send Message'}</span>
        <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink" />
      </motion.button>
    </motion.form>
  );
}

// Reusable Field components
interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label: string; }
function Field({ label, name, ...rest }: FieldProps) {
  return (
    <label className="block text-xs font-medium tracking-wide text-gray-400/90 group">
      <span className="mb-1 inline-block group-hover:text-neon-cyan transition-colors">{label}</span>
      <span className="animated-input-border block">
        <span className="field-inner block">
          <input
            name={name}
            {...rest}
            className={`w-full px-4 py-3 text-sm text-gray-200 placeholder-gray-500/60 focus:outline-none ${rest.className || ''}`}
          />
        </span>
      </span>
    </label>
  );
}

interface FieldTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> { label: string; }
function FieldTextArea({ label, name, ...rest }: FieldTextAreaProps) {
  return (
    <label className="block text-xs font-medium tracking-wide text-gray-400/90 group">
      <span className="mb-1 inline-block group-hover:text-neon-pink transition-colors">{label}</span>
      <span className="animated-input-border block">
        <span className="field-inner block">
          <textarea
            name={name}
            {...rest}
            className={`w-full resize-y px-4 py-3 text-sm text-gray-200 placeholder-gray-500/60 focus:outline-none ${rest.className || ''}`}
          />
        </span>
      </span>
    </label>
  );
}

