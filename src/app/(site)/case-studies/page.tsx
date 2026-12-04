import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/ui/Reveal';
import { CtaBand } from '@/components/Blocks';
import { STORIES } from '@/lib/content';
export const metadata = { title: 'Case Studies' };
export default function Cases() {
  return (<>
    <PageHero eyebrow="Case studies" title="Scenario walk-throughs" lead="TimelineTuner is new, so we don’t publish customer claims we can’t back. These walk-throughs are built from the sample project in the app or are clearly labelled composites — you can reproduce the numbers yourself." cta="Open the sample project" href="/signup" />
    <section className="section"><div className="wrap grid gap-8 md:grid-cols-3">{STORIES.map(s => (
      <Reveal key={s.slug}><Link href={`/case-studies/${s.slug}`} className="card block overflow-hidden transition hover:-translate-y-1"><div className="grid aspect-[16/9] place-items-center bg-[linear-gradient(135deg,#112237,#4256ff)] px-6 text-center text-2xl font-bold text-white">{s.tag.split(': ')[1]}</div><div className="p-7"><div className="eyebrow">{s.tag.split(':')[0]}</div><p className="mt-3 leading-7">{s.quote}</p><span className="mt-4 inline-block font-bold text-brand">Read more →</span></div></Link></Reveal>))}</div></section>
    <CtaBand />
  </>);
}
