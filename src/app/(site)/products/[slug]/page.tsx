import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import ProductMock from '@/components/ui/ProductMock';
import Reveal from '@/components/ui/Reveal';
import Accordion from '@/components/ui/Accordion';
import { Bullets, CtaBand, QuoteCard } from '@/components/Blocks';
import { PRODUCTS, PERSONAS, STORIES } from '@/lib/content';

export function generateStaticParams() { return PRODUCTS.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const p = PRODUCTS.find(x => x.slug === slug); return { title: p ? `TimelineTuner ${p.name}` : 'Product' }; }

export default async function Product({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = PRODUCTS.find(x => x.slug === slug); if (!p) notFound();
  return (
    <>
      <PageHero eyebrow={p.eyebrow} title={p.title} lead={p.lead} cta={p.comingSoon ? 'Join the waitlist' : 'Start free'} href={p.comingSoon ? '/contact' : '/signup'} />
      <section className="relative px-5 pb-8 pt-4"><div className="mx-auto max-w-4xl"><div className="absolute left-1/2 top-0 h-48 w-2/3 -translate-x-1/2 rounded-full bg-brand/20 blur-3xl" /><Reveal className="relative"><ProductMock /></Reveal></div></section>
      <section className="section"><div className="wrap"><p className="mx-auto max-w-4xl text-center text-2xl leading-10 text-ink-2">{p.statement}</p></div></section>
      {p.rows.map((r, i) => (
        <section key={r.title} className={`section ${i % 2 ? 'bg-paper' : ''}`}>
          <div className={`wrap grid items-center gap-12 lg:grid-cols-2 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
            <Reveal><div className="relative"><div className="dots-bg absolute -bottom-6 -left-6 h-40 w-40" /><div className="relative aspect-[4/3] overflow-hidden rounded-xl p-8 shadow-card" style={{ background: ['linear-gradient(135deg,#112237,#3d52c9)', 'linear-gradient(135deg,#1c2f55,#8a97ff)', 'linear-gradient(135deg,#0a1623,#6878ff)'][i % 3] }}>
              <svg viewBox="0 0 120 90" className="h-full w-full">{Array.from({ length: 7 }).map((_, k) => <rect key={k} x={6 + ((k * 13 + i * 9) % 40)} y={6 + k * 12} width={30 + ((k * 17 + i * 5) % 50)} height="6" rx="3" fill="#fff" opacity={0.25 + (k % 3) * 0.2} />)}<path d="M4 84 Q 40 40 70 56 T 116 10" stroke="#aab4ff" strokeWidth="1.6" fill="none" strokeDasharray="3 3" /></svg>
            </div></div></Reveal>
            <Reveal><div className="eyebrow mb-3">{p.name}</div><h2 className="h2 mb-5">{r.title}</h2><p className="lead mb-6">{r.body}</p><Bullets items={r.bullets} /></Reveal>
          </div>
        </section>
      ))}
      <section className="section">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2">
          <Reveal><div className="eyebrow mb-3">Scenario walk-through</div><h2 className="h3 mb-4 !text-[26px] leading-9">{STORIES[0].quote}</h2><p className="mb-6">Built from the sample project that ships inside the app, so you can reproduce every number yourself.</p><Link href="/case-studies/website-build" className="font-bold text-brand">Read more →</Link></Reveal>
          <Reveal><ProductMock /></Reveal>
        </div>
      </section>
      <section className="section bg-paper"><div className="wrap grid gap-6 md:grid-cols-2">{PERSONAS.slice(0, 2).map(q => <Reveal key={q.who}><QuoteCard {...q} /></Reveal>)}</div></section>
      <section className="section"><div className="wrap max-w-3xl"><h2 className="h2 mb-8 text-center">Frequently asked questions</h2><Accordion size="md" accent={false} openFirst={false} items={p.faqs.map(f => ({ title: f.q, content: <p className="pr-8">{f.a}</p> }))} /></div></section>
      <CtaBand title={p.comingSoon ? 'Tell us what your baseline plans look like' : `Put ${p.name} to work on your next plan`} cta={p.comingSoon ? 'Contact us' : 'Create your account'} href={p.comingSoon ? '/contact' : '/signup'} />
    </>
  );
}
