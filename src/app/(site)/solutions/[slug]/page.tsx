import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/ui/Reveal';
import { CtaBand, QuoteCard, SectionHead } from '@/components/Blocks';
import { TOPICS, PERSONAS } from '@/lib/content';

export function generateStaticParams() { return TOPICS.map(t => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const t = TOPICS.find(x => x.slug === slug); return { title: t?.title ?? 'Solutions' }; }
export default async function Topic({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = TOPICS.find(x => x.slug === slug); if (!t) notFound();
  const related = TOPICS.filter(x => x.group === t.group && x.slug !== t.slug).slice(0, 3);
  return (
    <>
      <PageHero dark eyebrow={t.eyebrow} title={t.title} lead={t.lead} cta="Start free" href="/signup" />
      <section className="section"><div className="wrap">
        <SectionHead title="What you get" />
        <div className="mt-12 grid gap-6 md:grid-cols-2">{t.points.map((p, i) => (
          <Reveal key={p.title} delay={i * 70} className="card flex gap-5 p-8"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-soft text-lg font-bold text-brand">{i + 1}</span><div><h3 className="text-xl">{p.title}</h3><p className="mt-2 leading-7">{p.body}</p></div></Reveal>))}
        </div>
      </div></section>
      <section className="section bg-paper"><div className="wrap grid gap-6 md:grid-cols-2">{PERSONAS.slice(0, 2).map(q => <Reveal key={q.who}><QuoteCard {...q} /></Reveal>)}</div></section>
      <section className="section"><div className="wrap"><SectionHead title="Keep exploring" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">{related.map(r => <Link key={r.slug} href={`/solutions/${r.slug}`} className="card block p-7 transition hover:-translate-y-1"><div className="eyebrow">{r.eyebrow.replace('Solutions · ', '')}</div><h3 className="mt-3 text-xl">{r.title}</h3><span className="mt-4 inline-block font-bold text-brand">Learn more →</span></Link>)}</div></div></section>
      <CtaBand />
    </>
  );
}
