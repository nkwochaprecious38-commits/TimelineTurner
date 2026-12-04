import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import { CtaBand } from '@/components/Blocks';
import ProductMock from '@/components/ui/ProductMock';
import { STORIES } from '@/lib/content';
import { SAMPLE_TASKS, cpm, tune, forecast } from '@/lib/engine';
export function generateStaticParams() { return STORIES.map(s => ({ slug: s.slug })); }
export default async function Case({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const s = STORIES.find(x => x.slug === slug); if (!s) notFound();
  const base = cpm(SAMPLE_TASKS), t = tune(SAMPLE_TASKS, 2500), f = forecast(SAMPLE_TASKS, 1500, 90);
  return (<>
    <PageHero eyebrow={s.tag} title={s.tag.split(': ')[1]} lead="An illustrative walk-through. This is not a customer story." cta={null} />
    <section className="section"><div className="wrap max-w-3xl space-y-8 text-[17px] leading-8">
      <ProductMock />
      <p>{s.quote}</p>
      {s.slug === 'website-build' ? (<>
        <h2 className="h3">What the engine found (live from the sample project)</h2>
        <ul className="list-disc space-y-2 pl-6"><li>Baseline critical path: <b>{base.duration} days</b> ({base.criticalPath.join(' → ')}).</li><li>Forecast at 90 days deadline: P50 <b>{f.p50}</b>, P80 <b>{f.p80}</b>, P90 <b>{f.p90}</b> days — on-time probability <b>{f.probOnTime}%</b>.</li>{t.recommended && <li>Tune’s “{t.recommended.name}” option: <b>{t.recommended.duration} days</b> for <b>${t.recommended.extraCost.toLocaleString()}</b> extra at a $2,500/day burn.</li>}</ul>
      </>) : <p>This composite shows the kind of reasoning TimelineTuner supports. Load the sample project in the app and adapt the tasks to your own plan to see the same analyses on your numbers.</p>}
    </div></section>
    <CtaBand title="Run these analyses on your own project" cta="Create your account" href="/signup" />
  </>);
}
