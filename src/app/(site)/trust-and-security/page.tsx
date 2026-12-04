import PageHero from '@/components/PageHero';
import Reveal from '@/components/ui/Reveal';
import { CtaBand, SectionHead } from '@/components/Blocks';
export const metadata = { title: 'Trust and Security' };
export default function Trust() {
  return (<>
    <PageHero dark eyebrow="Trust and security" title="Your plans are yours" lead="Here is exactly how data is handled today — including what we have not done yet." cta={null} />
    <section className="section"><div className="wrap">
      <SectionHead title="How we protect your data" />
      <div className="mt-12 grid gap-6 md:grid-cols-2">{[['Account isolation', 'Data is stored in Postgres (Supabase) with row-level security: each query can only see rows owned by the signed-in user.'], ['Private storage', 'Uploaded files go into a private bucket under a per-user folder, enforced by storage policies.'], ['Encryption in transit', 'All traffic uses HTTPS/TLS. Data at rest is encrypted by the managed database provider.'], ['Secrets stay server-side', 'AI keys and the service-role key are only ever used in server code and never sent to the browser.'], ['AI handling', 'Only computed schedule facts for the project you select are sent to the AI provider, and responses are validated before storage.'], ['Honest limits', 'TimelineTuner has not completed SOC 2 or similar audits. We will say so here when that changes.']].map(([t, d]) => <Reveal key={t} className="card p-8"><h3 className="text-xl">{t}</h3><p className="mt-3 leading-7">{d}</p></Reveal>)}</div>
    </div></section>
    <CtaBand />
  </>);
}
