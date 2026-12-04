import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import { CtaBand } from '@/components/Blocks';
import { Check, X } from 'lucide-react';
export function generateStaticParams() { return [{ slug: 'spreadsheets' }]; }
const ROWS: [string, boolean, boolean][] = [['Critical path calculated automatically', true, false], ['Probability of hitting a deadline', true, false], ['Cheapest-day-first compression scenarios', true, false], ['Schedule-quality checks with thresholds', true, false], ['Plain-English AI briefing from verified numbers', true, false], ['Flexible free-form notes and formulas', false, true]];
export default async function Compare({ params }: { params: Promise<{ slug: string }> }) {
  if ((await params).slug !== 'spreadsheets') notFound();
  return (<>
    <PageHero eyebrow="Compare" title="TimelineTuner vs. spreadsheets" lead="Spreadsheets are great for lists. Timelines need a network model, uncertainty and trade-offs." cta="Try it free" href="/signup" />
    <section className="section"><div className="wrap max-w-3xl"><div className="card overflow-hidden"><table className="w-full text-left"><thead className="bg-ink-2 text-white"><tr><th className="p-4">Capability</th><th className="p-4 text-center">TimelineTuner</th><th className="p-4 text-center">Spreadsheet</th></tr></thead><tbody>{ROWS.map(([r, a, b]) => <tr key={r} className="border-t border-[#e8ecf5]"><td className="p-4">{r}</td>{[a, b].map((v, i) => <td key={i} className="p-4 text-center">{v ? <Check className="mx-auto text-brand" /> : <X className="mx-auto text-ink-mute/50" />}</td>)}</tr>)}</tbody></table></div></div></section>
    <CtaBand />
  </>);
}
