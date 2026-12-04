import Link from 'next/link';
import { Check } from 'lucide-react';
import Accordion from './ui/Accordion';
import Reveal from './ui/Reveal';

export function SectionHead({ eyebrow, title, lead, center = true }: { eyebrow?: string; title: React.ReactNode; lead?: React.ReactNode; center?: boolean }) {
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} max-w-3xl`}>
      {eyebrow && <div className="eyebrow mb-4">{eyebrow}</div>}
      <h2 className="h2">{title}</h2>
      {lead && <p className="lead mt-5">{lead}</p>}
    </Reveal>
  );
}

export function CtaBand({ title = 'Find out how TimelineTuner fits your next project plan', cta = 'Let’s Talk', href = '/demo' }: { title?: string; cta?: string; href?: string }) {
  return (
    <section className="hero-dark py-20 text-center text-white">
      <div className="wrap"><h3 className="mx-auto max-w-3xl text-3xl font-bold !text-white md:text-4xl">{title}</h3><Link href={href} className="btn btn-primary mt-8">{cta} →</Link></div>
    </section>
  );
}

export function FaqGroups({ groups }: { groups: { group: string; items: { q: string; a: string }[] }[] }) {
  return (
    <div className="grid gap-12 md:grid-cols-2">
      {groups.map(g => (
        <div key={g.group}><h3 className="h3 mb-5">{g.group}</h3><Accordion size="md" accent={false} openFirst={false} items={g.items.map(i => ({ title: i.q, content: <p className="pr-8">{i.a}</p> }))} /></div>
      ))}
    </div>
  );
}

export function ArtCard({ title, hue = 0, kind = 0, children }: { title?: string; hue?: number; kind?: number; children?: React.ReactNode }) {
  const g = [`linear-gradient(135deg,#112237,#26407a)`, `linear-gradient(135deg,#1c2f55,#6878ff)`, `linear-gradient(135deg,#0a1623,#3a4fb8)`, `linear-gradient(135deg,#15294a,#8a97ff)`][(kind + hue) % 4];
  const bars = [[8, 30, 40], [22, 25, 58], [40, 30, 36], [58, 20, 70], [66, 26, 44]];
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-xl shadow-card" style={{ background: g }}>
      <svg viewBox="0 0 100 130" className="absolute inset-0 h-full w-full opacity-40" preserveAspectRatio="xMidYMid slice">
        {bars.map(([x, w, y], i) => <rect key={i} x={x + (kind * 7) % 20} y={y + i * 10} width={w} height="6" rx="3" fill="#fff" opacity={0.2 + i * 0.12} />)}
        <path d="M5 112 C 30 90, 50 100, 95 70" stroke="#aab4ff" strokeWidth="1.5" fill="none" strokeDasharray="3 3" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-24"><h3 className="text-xl font-bold !text-white md:text-2xl">{title}</h3></div>
      {children}
    </div>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return <ul className="space-y-3">{items.map(b => <li key={b} className="flex gap-3 text-[16px] text-ink"><span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/90 text-white"><Check size={12} strokeWidth={3} /></span>{b}</li>)}</ul>;
}

export function QuoteCard({ who, org, quote, tag = 'Illustrative persona' }: { who: string; org: string; quote: string; tag?: string }) {
  return (
    <div className="relative h-full rounded-xl bg-white p-8 shadow-card md:p-10">
      <span className="absolute left-8 top-4 text-8xl font-black leading-none text-brand/10">“</span>
      <div className="relative mb-6 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-brand to-ink-2 text-2xl font-bold text-white">{who.split(' ').filter(w => /^[A-Z]/.test(w)).map(w => w[0]).slice(0, 2).join('')}</div>
      <div className="text-sm font-bold text-brand">{who}, {org}</div>
      <p className="mt-4 text-xl font-bold leading-8 text-ink-2">“{quote}”</p>
      <div className="mt-6 inline-block rounded bg-paper-2 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-mute">{tag} — not a customer testimonial</div>
    </div>
  );
}
