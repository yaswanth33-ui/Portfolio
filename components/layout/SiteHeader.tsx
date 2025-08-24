"use client";
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { personal } from '../../config/personal';

// Base navigation without the gated AI Showcase; we'll inject it once unlocked
const baseNav = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Experience' },
  { href: '#blog', label: 'Insights' },
  { href: '#contact', label: 'Contact' }
];

import { useEffect, useState } from 'react';

export function SiteHeader() {
  const [active, setActive] = useState<string>('#about');
  const [showcaseUnlocked, setShowcaseUnlocked] = useState(false);

  // Determine at mount if already unlocked (persisted)
  useEffect(()=>{
    try {
      if (typeof window !== 'undefined' && localStorage.getItem('showcaseUnlocked')==='1') {
        setShowcaseUnlocked(true);
      }
    } catch {}
    const onUnlock = () => setShowcaseUnlocked(true);
    const onLock = () => {
      setShowcaseUnlocked(false);
      // If user was on showcase anchor, shift active to about to prevent highlighting a missing item
      setActive(a => a === '#showcase' ? '#about' : a);
    };
    window.addEventListener('showcase:unlocked', onUnlock as EventListener);
    window.addEventListener('showcase:locked', onLock as EventListener);
    return () => {
      window.removeEventListener('showcase:unlocked', onUnlock as EventListener);
      window.removeEventListener('showcase:locked', onLock as EventListener);
    };
  },[]);

  const nav = showcaseUnlocked
    ? [ baseNav[0], baseNav[1], { href: '#showcase', label: 'AI Showcase' }, ...baseNav.slice(2) ]
    : baseNav;
  const router = useRouter();

  useEffect(() => {
    const handler = () => {
      const offsets = nav.map(item => {
        const el = document.querySelector(item.href) as HTMLElement | null;
        if (!el) return { href: item.href, top: Infinity };
        const rect = el.getBoundingClientRect();
        return { href: item.href, top: Math.abs(rect.top) };
      });
      const closest = offsets.reduce((a,b) => b.top < a.top ? b : a, offsets[0]);
      if (closest && closest.href !== active) setActive(closest.href);
    };
    window.addEventListener('scroll', handler, { passive: true });
    handler();
    return () => window.removeEventListener('scroll', handler);
  }, [active, nav]);

  const smoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return; // external / normal
    e.preventDefault();
    const el = document.querySelector(href) as HTMLElement | null;
    if (el) {
      window.history.replaceState(null, '', href);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      router.push('/' + href); // navigate then ScrollHandler will handle
    }
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur border-b border-white/10 bg-black/60">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
  <Link href="/" className="font-mono text-sm tracking-wider neon-text">{personal.shortName.toUpperCase()}</Link>
        <nav className="hidden md:flex gap-8 text-sm">
          {nav.map(n => (
            <motion.a
              key={n.href}
              href={n.href}
              onClick={(e) => smoothScroll(e, n.href)}
              whileHover={{ color: '#00f5ff' }}
              className={`relative transition-colors ${active===n.href ? 'text-white' : 'text-gray-300 hover:text-white'}`}
            >
              {n.label}
              {active===n.href && (
                <motion.span layoutId="nav-underline" className="absolute -bottom-2 left-0 right-0 h-[2px] bg-gradient-to-r from-neon-cyan to-neon-pink rounded-full" />
              )}
            </motion.a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-[11px] font-mono text-gray-400">{personal.role}</span>
          <Link href="/resume" className="text-xs font-medium px-4 py-2 rounded-md gradient-border">Resume</Link>
        </div>
      </div>
    </header>
  );
}
