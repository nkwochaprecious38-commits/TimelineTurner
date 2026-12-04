'use client';
import { useState } from 'react';
export default function LeadForm({ kind = 'demo', button = 'Request a demo', typeField = false }: { kind?: 'demo' | 'contact'; button?: string; typeField?: boolean }) {
  const [s, setS] = useState<'idle' | 'busy' | 'ok'>('idle'); const [err, setErr] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(''); setS('busy');
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const r = await fetch('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, ...f }) });
    if (r.ok) setS('ok'); else { setS('idle'); setErr((await r.json().catch(() => ({}))).error || 'Something went wrong.'); }
  }
  if (s === 'ok') return <div className="rounded-xl bg-brand-soft p-8 text-center"><div className="text-2xl font-bold text-ink-2">Thank you!</div><p className="mt-2 text-ink">We’ve received your message and will reply by email.</p></div>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required className="input" /></div>
        <div><label className="label" htmlFor="email">Work email</label><input id="email" name="email" type="email" required className="input" /></div>
        <div><label className="label" htmlFor="company">Company</label><input id="company" name="company" className="input" /></div>
        {typeField && <div><label className="label" htmlFor="company_type">Company type</label><select id="company_type" name="company_type" className="input"><option>Agency</option><option>Consultancy</option><option>In-house team</option><option>Freelancer</option><option>Other</option></select></div>}
      </div>
      <div><label className="label" htmlFor="message">How can we help?</label><textarea id="message" name="message" rows={4} className="input" /></div>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
      <button className="btn btn-primary" disabled={s === 'busy'}>{s === 'busy' ? 'Sending…' : button}</button>
    </form>
  );
}
