'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Briefcase, Building2, User, MoreHorizontal } from 'lucide-react';
import { PLANS, PAID, type PlanId } from '@/lib/plans';

const TYPES = [
  { id: 'agency', label: 'Agency / Studio', Icon: Building2, rec: 'pro' as PlanId },
  { id: 'consultancy', label: 'Consultancy', Icon: Briefcase, rec: 'pro' as PlanId },
  { id: 'freelancer', label: 'Freelancer', Icon: User, rec: 'starter' as PlanId },
  { id: 'other', label: 'Other', Icon: MoreHorizontal, rec: 'starter' as PlanId },
];
export default function PricingClient({ signedIn }: { signedIn: boolean }) {
  const [sel, setSel] = useState<string | null>(null);
  const [rec, setRec] = useState<PlanId | null>(null);
  return (
    <>
      <div className="mt-14">
        <h2 className="text-2xl font-bold">What type of company do you work for?</h2>
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-5">
          {TYPES.map(t => (
            <button key={t.id} onClick={() => { setSel(t.id); setRec(null); }} aria-pressed={sel === t.id} className={`flex h-44 w-[200px] flex-col items-center justify-center gap-4 rounded-lg bg-white shadow-card transition hover:-translate-y-1 ${sel === t.id ? 'ring-2 ring-brand' : ''}`}>
              <t.Icon size={46} strokeWidth={1.3} className="text-ink-2" /><span className="text-[15px]">{t.label}</span>
            </button>
          ))}
        </div>
        <button disabled={!sel} onClick={() => setRec(TYPES.find(t => t.id === sel)!.rec)} className="btn btn-solid mt-10 !px-10 disabled:!bg-[#c4cfe0]">Next <ArrowRight size={16} /></button>
        {rec && <p role="status" className="mx-auto mt-6 max-w-lg rounded-lg bg-brand-soft p-4 text-ink-2">Based on your answer we suggest the <b>{PLANS[rec].name}</b> plan — {PLANS[rec].tagline}</p>}
      </div>
      <div id="plans" className="mx-auto mt-20 grid max-w-5xl gap-6 text-left md:grid-cols-3">
        {PAID.map(id => { const p = PLANS[id]; const hi = rec ? rec === id : id === 'pro'; return (
          <div key={id} className={`relative flex flex-col rounded-2xl bg-white p-8 shadow-card ${hi ? 'ring-2 ring-brand' : ''}`}>
            {hi && <span className="absolute -top-3 left-8 rounded bg-brand px-3 py-1 text-xs font-bold text-white">{rec ? 'Suggested for you' : 'Most popular'}</span>}
            <h3 className="text-2xl">{p.name}</h3><p className="mt-1 text-sm text-ink-mute">{p.tagline}</p>
            <div className="mt-6 flex items-baseline gap-1"><span className="text-5xl font-bold text-ink-2">${p.price}</span><span className="text-ink-mute">/ month</span></div>
            <ul className="mt-6 flex-1 space-y-3">{p.features.map(f => <li key={f} className="flex gap-2.5 text-[15px]"><Check size={18} className="mt-0.5 shrink-0 text-brand" />{f}</li>)}</ul>
            {signedIn
              ? <Link href="/app/billing" className={`btn mt-8 ${hi ? 'btn-primary' : 'btn-outline'}`}>Choose {p.name}</Link>
              : <Link href={`/signup?plan=${id}`} className={`btn mt-8 ${hi ? 'btn-primary' : 'btn-outline'}`}>Get {p.name}</Link>}
          </div>); })}
      </div>
      <p className="mx-auto mt-6 max-w-xl text-sm text-ink-mute">Checkout is hosted by Selar. Plans are activated after payment is verified, never from a redirect alone. Start on the free Trial first if you prefer.</p>
    </>
  );
}
