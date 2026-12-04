'use client';
import { useState } from 'react';
export default function NewsletterForm() {
  const [s, setS] = useState<'idle' | 'busy' | 'ok' | string>('idle');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const email = String(new FormData(e.currentTarget).get('email'));
    setS('busy');
    const r = await fetch('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'newsletter', name: 'Subscriber', email }) });
    setS(r.ok ? 'ok' : (await r.json().catch(() => ({}))).error || 'Something went wrong.');
  }
  if (s === 'ok') return <p className="text-sm text-brand-mid">Thanks — you’re on the list.</p>;
  return (
    <form onSubmit={submit} className="flex max-w-sm gap-2">
      <input name="email" type="email" required placeholder="you@agency.com" aria-label="Email" className="input !bg-white/10 !text-white !border-white/25 placeholder:!text-white/50" />
      <button className="btn btn-solid" disabled={s === 'busy'}>{s === 'busy' ? '…' : 'Join'}</button>
      {s !== 'idle' && s !== 'busy' && <span className="sr-only">{s}</span>}
    </form>
  );
}
