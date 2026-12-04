import Link from 'next/link';
import { Check, ExternalLink } from 'lucide-react';
import { supabaseServer } from '@/lib/supabase/server';
import { getAccount } from '@/lib/account';
import { PLANS, PAID } from '@/lib/plans';
import ActionForm from '@/components/ActionForm';
import { submitClaim } from '../actions';
export const metadata = { title: 'Billing' };
export default async function Billing({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  const acct = await getAccount(sb, user!.id);
  const [{ data: claims }, { data: usage }] = await Promise.all([
    sb.from('tlt_payment_claims').select('*').order('created_at', { ascending: false }).limit(10),
    sb.from('tlt_usage_events').select('kind,credits,created_at').order('created_at', { ascending: false }).limit(10),
  ]);
  const pct = Math.min(100, Math.round((acct.used / acct.plan.credits) * 100));
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl">Billing & usage</h1>
      {notice && <p role="alert" className="mt-4 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</p>}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="card p-6"><div className="text-sm font-semibold text-ink-3">Current plan</div><div className="mt-1 text-3xl font-bold text-ink-2">{acct.plan.name}{acct.plan.price ? <span className="text-base font-normal text-ink-mute"> · ${acct.plan.price}/mo</span> : null}</div>
          {acct.sub?.current_period_end && <p className="mt-1 text-sm text-ink-3">Renews/ends {new Date(acct.sub.current_period_end).toLocaleDateString()}</p>}
          <ul className="mt-4 space-y-1.5 text-sm">{acct.plan.features.map(f => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-brand" />{f}</li>)}</ul></div>
        <div className="card p-6"><div className="text-sm font-semibold text-ink-3">Credits this month</div><div className="mt-1 text-3xl font-bold text-ink-2">{acct.used} <span className="text-base font-normal text-ink-mute">/ {acct.plan.credits}</span></div>
          <div className="mt-3 h-3 rounded bg-paper-2"><div className={`h-3 rounded ${pct > 85 ? 'bg-red-500' : 'bg-brand'}`} style={{ width: pct + '%' }} /></div>
          <p className="mt-3 text-xs text-ink-mute">Analyze/Forecast 1 · Tune 2 · AI briefing +1. Resets on the 1st.</p>
          <ul className="mt-4 divide-y divide-[#eef1f8] text-sm">{(usage ?? []).slice(0, 5).map((u, i) => <li key={i} className="flex justify-between py-1.5"><span className="capitalize">{u.kind.replace('+', ' + ')}</span><span className="text-ink-mute">−{u.credits} · {new Date(u.created_at).toLocaleDateString()}</span></li>)}</ul></div>
      </div>

      <h2 className="mt-12 text-2xl">Upgrade</h2>
      <div className="mt-5 grid gap-6 md:grid-cols-3">
        {PAID.map(id => { const p = PLANS[id]; const cur = acct.planId === id; return (
          <div key={id} className={`card flex flex-col p-6 ${cur ? 'ring-2 ring-brand' : ''}`}><h3 className="text-xl">{p.name}</h3><div className="mt-2 text-4xl font-bold text-ink-2">${p.price}<span className="text-base font-normal text-ink-mute">/mo</span></div>
            <ul className="mt-4 flex-1 space-y-1.5 text-sm">{p.features.slice(0, 5).map(f => <li key={f} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-brand" />{f}</li>)}</ul>
            {cur ? <div className="btn btn-outline mt-5 pointer-events-none opacity-70">Current plan</div> : p.checkout ? <a href={p.checkout} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-5">Pay with Selar <ExternalLink size={14} /></a> : <span className="mt-5 text-sm text-red-600">Checkout link not configured</span>}
          </div>); })}
      </div>

      <div className="card mt-10 p-6">
        <h2 className="text-lg">Paid already? Confirm your order</h2>
        <p className="mt-1 text-sm text-ink-3">Returning from checkout does not activate a plan by itself. Enter the order reference from your Selar receipt (sent to <b>{user!.email}</b>). Your plan is activated once the payment is verified.</p>
        <ActionForm action={submitClaim} submit="Submit for verification" className="mt-4 max-w-xl" resetOnOk>
          <div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="plan">Plan paid for</label><select id="plan" name="plan" className="input">{PAID.map(id => <option key={id} value={id}>{PLANS[id].name} — ${PLANS[id].price}</option>)}</select></div><div><label className="label" htmlFor="reference">Order reference</label><input id="reference" name="reference" required className="input" /></div></div>
        </ActionForm>
        {(claims ?? []).length > 0 && <table className="mt-6 w-full text-left text-sm"><thead className="text-ink-3"><tr><th className="py-2">Date</th><th>Plan</th><th>Reference</th><th>Status</th></tr></thead><tbody>{(claims ?? []).map(c => <tr key={c.id} className="border-t border-[#eef1f8]"><td className="py-2">{new Date(c.created_at).toLocaleDateString()}</td><td className="capitalize">{c.plan}</td><td>{c.reference}</td><td><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${c.status === 'verified' ? 'bg-emerald-50 text-emerald-700' : c.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>{c.status}</span></td></tr>)}</tbody></table>}
      </div>
      <p className="mt-6 text-xs text-ink-mute">Need a change or cancellation? <Link href="/contact" className="font-bold text-brand">Contact us</Link>.</p>
    </div>
  );
}
