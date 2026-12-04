'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';
export default function PasswordForm() {
  const [m, setM] = useState<{ t: 'err' | 'ok'; s: string } | null>(null); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const pw = String(f.get('pw')); setM(null);
    if (pw.length < 8) return setM({ t: 'err', s: 'Use at least 8 characters.' });
    if (pw !== String(f.get('pw2'))) return setM({ t: 'err', s: 'Passwords do not match.' });
    setBusy(true); const { error } = await supabaseBrowser().auth.updateUser({ password: pw }); setBusy(false);
    if (error) setM({ t: 'err', s: error.message }); else { setM({ t: 'ok', s: 'Password updated.' }); form.reset(); }
  }
  return (<form onSubmit={go} className="mt-4 space-y-4"><div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="pw">New password</label><input id="pw" name="pw" type="password" minLength={8} required autoComplete="new-password" className="input" /></div><div><label className="label" htmlFor="pw2">Confirm</label><input id="pw2" name="pw2" type="password" minLength={8} required autoComplete="new-password" className="input" /></div></div>
    {m && <p role={m.t === 'err' ? 'alert' : 'status'} className={`rounded-md px-4 py-2.5 text-sm ${m.t === 'err' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>{m.s}</p>}
    <button className="btn btn-solid" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></form>);
}
