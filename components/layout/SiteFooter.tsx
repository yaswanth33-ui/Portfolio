import { personal } from '../../config/personal';

const nav = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Insights', href: '#blog' },
  { label: 'Contact', href: '#contact' }
];

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-32 pt-20 pb-10 text-sm">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/60 to-black" />
      <div className="absolute -top-px left-0 right-0 h-px bg-gradient-to-r from-neon-cyan via-neon-pink to-neon-purple" />
      <div className="relative max-w-7xl mx-auto px-6 flex flex-col gap-8">
        {/* Top row: brand + socials */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-base font-semibold tracking-wide"><span className="text-neon-cyan">Yaswanth</span> <span className="text-neon-pink">Reddy</span></span>
            <p className="text-xs md:text-sm text-gray-400/90 max-w-xl leading-relaxed">
              {personal.tagline}
            </p>
          </div>
          <div className="flex gap-3">
            {personal.socials.github && <IconLink href={personal.socials.github} label="GitHub" variant="cyan"><GitHubIcon /></IconLink>}
            {personal.socials.linkedin && <IconLink href={personal.socials.linkedin} label="LinkedIn" variant="pink"><LinkedInIcon /></IconLink>}
            {personal.socials.kaggle && <IconLink href={personal.socials.kaggle} label="Kaggle" variant="purple"><KaggleIcon /></IconLink>}
            <IconLink href={`mailto:${personal.email}`} label="Email" variant="neutral"><MailIcon /></IconLink>
          </div>
        </div>
        {/* Middle row: flat inline nav */}
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-xs md:text-[13px] text-gray-400">
          {nav.map(n => (
            <a key={n.href} href={n.href} className="relative group hover:text-neon-cyan focus:outline-none focus:ring-2 focus:ring-neon-cyan/40 rounded px-1 py-0.5 transition-colors">
              <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-neon-cyan group-hover:w-full transition-all"></span>
              {n.label}
            </a>
          ))}
        </nav>
        {/* Bottom meta */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t border-white/5">
          <p className="text-[11px] md:text-xs text-gray-500 tracking-wide text-center md:text-left">
            © {year} {personal.name}. {personal.role}.
          </p>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 -bottom-6 h-24 bg-[radial-gradient(circle_at_50%_0%,#00f5ff33,transparent_70%)] opacity-30" />
      <div className="pointer-events-none absolute -bottom-10 right-10 w-28 h-28 rounded-full border border-neon-cyan/30 animate-pulse opacity-20" />
    </footer>
  );
}

function IconLink({ href, label, children, variant }: { href:string; label:string; children:React.ReactNode; variant:'cyan'|'pink'|'purple'|'neutral' }){
  const color = variant==='cyan'? 'text-neon-cyan hover:bg-neon-cyan/10': variant==='pink'? 'text-neon-pink hover:bg-neon-pink/10': variant==='purple'? 'text-neon-purple hover:bg-neon-purple/10':'text-gray-400 hover:bg-white/10';
  return (
    <a
      href={href}
      aria-label={label}
      target={href.startsWith('http')? '_blank': undefined}
      rel={href.startsWith('http')? 'noopener noreferrer': undefined}
      className={`w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-[15px] transition-all hover:shadow-[0_0_0_2px_rgba(255,255,255,0.08)] focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 ${color}`}
    >
      {children}
    </a>
  );
}

const GitHubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.1-1.2-1.4-1.2-1.4-1-.7.1-.7.1-.7 1.1.1 1.6 1.2 1.6 1.2 1 .1.7 1.9 2.9 2.3.2-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3 0 0 1-.3 3.3 1.2a11.3 11.3 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.5.2 2.7.1 3 .8.8 1.2 1.9 1.2 3.2 0 4.6-2.7 5.6-5.3 5.9.4.3.8 1 .8 2.1v3.1c0 .3.2.7.8.6A11.52 11.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
);
const LinkedInIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5.001 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3zM9 9h3.7v1.71h.05c.52-.98 1.8-2.01 3.7-2.01 4 0 4.75 2.64 4.75 6.07V21h-4v-5.18c0-1.24-.02-2.84-1.73-2.84-1.74 0-2.01 1.36-2.01 2.75V21H9z"/></svg>
);
const KaggleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 3.5h4v16H4zM20.3 19.5h-4.7l-4.6-6.4 4.5-6.6h4.8l-4.8 6.5 4.8 6.5Z"/></svg>
);
const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7.5 11.4 13c.37.26.83.26 1.2 0L21 7.5"/></svg>
);
