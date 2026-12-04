import PageHero from '@/components/PageHero';
import Reveal from '@/components/ui/Reveal';
import { CtaBand } from '@/components/Blocks';
const POSTS = [
  { t: 'Why agency timelines slip — and where the slack hides', k: 'Playbook', d: 'Most delays start on tasks that were never on the critical path. A practical look at float, hidden dependencies and approvals.' },
  { t: 'Estimating with ranges instead of single dates', k: 'Guide', d: 'Three-point estimates, triangular distributions and why P80 is a better promise than best case.' },
  { t: 'The cheapest way to claw back a week', k: 'Guide', d: 'How time–cost trade-offs work, and why crashing the wrong task buys you nothing.' },
  { t: 'Five schedule-quality checks every plan should pass', k: 'Checklist', d: 'Missing logic, high float, long tasks, zero-duration work and critical-path density, explained.' },
  { t: 'Writing a client-safe status update', k: 'Template', d: 'A calm, factual structure for status notes when the news is not great.' },
  { t: 'CSV import format reference', k: 'Docs', d: 'Columns, optional fields and common validation errors when importing a plan.' },
];
export const metadata = { title: 'Resources' };
export default function Resources() {
  return (<>
    <PageHero eyebrow="Resources" title="Guides for planning with confidence" lead="Short, practical reading for agency delivery teams. Titles below are previews of what we’re publishing — the CSV reference is available now in the app." cta={null} />
    <section className="section"><div className="wrap grid gap-6 md:grid-cols-2 lg:grid-cols-3">{POSTS.map(p => <Reveal key={p.t}><article className="card h-full p-8"><div className="eyebrow">{p.k}</div><h3 className="mt-3 text-xl leading-7">{p.t}</h3><p className="mt-3 leading-7">{p.d}</p><div className="mt-5 text-sm font-semibold text-ink-mute">Coming soon</div></article></Reveal>)}</div></section>
    <CtaBand />
  </>);
}
