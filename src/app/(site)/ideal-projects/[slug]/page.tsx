import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/ui/Reveal';
import { Bullets, CtaBand, SectionHead } from '@/components/Blocks';
import { IDEAL } from '@/lib/content';
export function generateStaticParams() { return IDEAL.map(i => ({ slug: i.slug })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = IDEAL.find(x => x.slug === slug); if (!p) notFound();
  return (<>
    <PageHero dark eyebrow="Ideal projects" title={p.name} lead={p.blurb} cta="Start free" href="/signup" />
    <section className="section"><div className="wrap"><SectionHead title={`Why ${p.name.toLowerCase()} suit TimelineTuner`} />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[['The challenge', 'Dates are fixed, dependencies cross teams and single-point estimates hide real risk.'], ['How TimelineTuner helps', 'Analyze finds the critical path, Forecast gives probabilities, and Tune shows the cheapest way to recover time.'], ['What you walk away with', 'A defensible date, a ranked list of risk drivers and options to share with the client.']].map(([t, d]) => <Reveal key={t} className="card p-8"><h3 className="text-xl">{t}</h3><p className="mt-3 leading-7">{d}</p></Reveal>)}
      </div>
      <div className="mx-auto mt-14 max-w-xl"><Bullets items={['Import tasks from CSV or build them in the app', 'Run Analyze, Forecast and Tune in seconds', 'Share an AI-written, client-safe status note']} /></div>
    </div></section>
    <CtaBand />
  </>);
}
