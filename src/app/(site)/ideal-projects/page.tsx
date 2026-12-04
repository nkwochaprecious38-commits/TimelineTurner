import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/ui/Reveal';
import { ArtCard, CtaBand } from '@/components/Blocks';
import { IDEAL } from '@/lib/content';
export const metadata = { title: 'Ideal Projects' };
export default function Ideal() {
  return (<>
    <PageHero dark eyebrow="Solutions" title="Ideal projects for TimelineTuner" lead="TimelineTuner earns its keep wherever dates are firm, dependencies are tangled and estimates are uncertain." cta="Start free" href="/signup" />
    <section className="section"><div className="wrap grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{IDEAL.map((p, i) => <Reveal key={p.slug} delay={(i % 4) * 70}><Link href={`/ideal-projects/${p.slug}`} className="block"><ArtCard title={p.name} kind={i} /><p className="mt-4 leading-7">{p.blurb}</p></Link></Reveal>)}</div></section>
    <CtaBand />
  </>);
}
