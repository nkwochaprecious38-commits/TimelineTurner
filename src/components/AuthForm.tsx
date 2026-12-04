'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabaseBrowser } from '@/lib/supabase/client';

type Mode = 'login' | 'signup' | 'forgot' | 'reset';
const pwOk = (p: string) => p.length >= 8;

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter(); const qs = useSearchParams();
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(''); setMsg('');
    const f = new FormData(e.currentTarget); const email = String(f.get('email') ?? '').trim(); const password = String(f.get('password') ?? '');
    const sb = supabaseBrowser(); setBusy(true);
    try {
      if (mode === 'signup') {
        if (!pwOk(password)) throw new Error('Password must be at least 8 characters.');
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: String(f.get('name') ?? '') }, emailRedirectTo: `${location.origin}/auth/callback` } });
        if (error) throw error;
        if (data.session) { router.push(qs.get('plan') ? '/app/billing' : '/app'); router.refresh(); }
        else setMsg('Check your inbox to confirm your email, then log in.');
      } else if (mode === 'login') {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const next = qs.get('next'); router.push(next && next.startsWith('/app') ? next : '/app'); router.refresh();
      } else if (mode === 'forgot') {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/reset-password` });
        if (error) throw error;
        setMsg('If an account exists for that email, a reset link is on its way.');
      } else {
        if (!pwOk(password)) throw new Error('Password must be at least 8 characters.');
        if (password !== String(f.get('confirm'))) throw new Error('Passwords do not match.');
        const { error } = await sb.auth.updateUser({ password });
        if (error) throw error;
        setMsg('Password updated. Redirecting…'); setTimeout(() => { router.push('/app'); router.refresh(); }, 900);
      }
    } catch (e) { setErr(e instanceof Error ? e.message : 'Something went wrong.'); } finally { setBusy(false); }
  }
  const label = { login: 'Log in', signup: 'Create account', forgot: 'Send reset link', reset: 'Update password' }[mode];
  return (
    <form onSubmit={submit} className="space-y-5" noValidate={false}>
      {mode === 'signup' && <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" className="input" /></div>}
      {mode !== 'reset' && <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" /></div>}
      {mode !== 'forgot' && <div><div className="flex items-center justify-between"><label className="label" htmlFor="password">{mode === 'reset' ? 'New password' : 'Password'}</label>{mode === 'login' && <Link href="/forgot-password" className="mb-1.5 text-sm font-semibold text-brand">Forgot?</Link>}</div><input id="password" name="password" type="password" required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="input" /></div>}
      {mode === 'reset' && <div><label className="label" htmlFor="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" required minLength={8} className="input" /></div>}
      {err && <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
      {msg && <p role="status" className="rounded-md bg-brand-soft px-4 py-3 text-sm text-ink-2">{msg}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : label}</button>
    </form>
  );
}
