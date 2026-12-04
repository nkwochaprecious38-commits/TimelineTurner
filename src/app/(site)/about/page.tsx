import PageHero from '@/components/PageHero';
import Reveal from '@/components/ui/Reveal';
import { CtaBand, SectionHead } from '@/components/Blocks';
export const metadata = { title: 'About' };
export default function About() {
  return (<>
    <PageHero dark eyebrow="About TimelineTuner" title="Planning tools should tell you the truth about your date" lead="TimelineTuner exists because agency timelines are usually one hopeful date and a spreadsheet. We replace that with probabilities, trade-offs and clear next steps." cta="Get in touch" href="/contact" />
    <section className="section"><div className="wrap">
      <SectionHead title="What we believe" />
      <div className="mt-12 grid gap-6 md:grid-cols-3">{[['Numbers before narrative', 'Schedule math is deterministic and inspectable. AI explains results; it never invents them.'], ['Honesty by default', 'We label illustrative content, state limitations and don’t claim certifications we don’t hold.'], ['No-code, not no-rigour', 'Anyone on the team should run a critical-path analysis — with the rigour of a specialist tool.']].map(([t, d]) => <Reveal key={t} className="card p-8"><h3 className="text-xl">{t}</h3><p className="mt-3 leading-7">{d}</p></Reveal>)}</div>
    </div></section>
    <CtaBand />
  </>);
}
