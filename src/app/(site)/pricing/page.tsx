import Reveal from '@/components/ui/Reveal';
import PricingClient from '@/components/PricingClient';
import { CtaBand, FaqGroups } from '@/components/Blocks';
import { supabaseServer } from '@/lib/supabase/server';
import { Users, Database, LifeBuoy } from 'lucide-react';
export const metadata = { title: 'Pricing' };
export const dynamic = 'force-dynamic';
export default async function Pricing() {
  const sb = await supabaseServer(); const { data } = await sb.auth.getUser();
  return (<>
    <section className="bg-gradient-to-b from-[#b9c9e6] via-[#e9eef8] to-white px-0 pb-24 pt-40 text-center md:pt-48">
      <div className="wrap">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-2">TimelineTuner pricing</div>
        <h1 className="h1 mx-auto mt-5 max-w-3xl">Simple monthly plans for every kind of agency.</h1>
        <p className="mx-auto mt-7 max-w-xl text-[17px] leading-8">Tell us about your work and we’ll suggest where to start. Every plan includes critical-path analysis, schedule-quality checks and Monte Carlo forecasting.</p>
        <PricingClient signedIn={!!data.user} />
      </div>
    </section>
    <section className="section">
      <div className="wrap text-center"><h2 className="h2">Value-added benefits for your projects and teams</h2>
        <div className="mx-auto mt-14 grid max-w-5xl gap-10 md:grid-cols-3">
          {[[Users, 'Unlimited viewers', 'Collaboration is critical — share analyses with as many teammates as you need on Pro and Agency.'], [Database, 'Your data, your plan', 'Import CSV plans, keep every analysis in history and export results any time.'], [LifeBuoy, 'Human support', 'Real people answer questions about estimates, imports and interpreting results.']].map(([I, t, d]) => { const Icon = I as typeof Users; return <Reveal key={t as string}><Icon size={52} strokeWidth={1.2} className="mx-auto text-brand" /><h3 className="mt-6 text-xl">{t as string}</h3><p className="mt-3 leading-7">{d as string}</p></Reveal>; })}
        </div>
      </div>
    </section>
    <section className="section bg-paper"><div className="wrap"><FaqGroups groups={[{ group: 'Plans and credits', items: [{ q: 'What is a credit?', a: 'Analyze and Forecast use 1 credit, Tune uses 2, and AI briefings add 1. Credits reset on the 1st of each month.' }, { q: 'Can I try before paying?', a: 'Yes. The free Trial includes 1 project, 25 tasks and 5 credits per month.' }] }, { group: 'Payments', items: [{ q: 'How is my plan activated?', a: 'After paying through the Selar link, submit your order reference on the Billing page. Your plan switches on once the payment is verified.' }, { q: 'Which currency?', a: 'Prices are listed in USD; Selar can show local currency at checkout.' }] }]} /></div></section>
    <CtaBand title="Not sure which plan fits? Talk to us" cta="Contact us" href="/contact" />
  </>);
}
