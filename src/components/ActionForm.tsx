'use client';
import { useActionState } from 'react';
import type { State } from '@/app/app/actions';
export default function ActionForm({ action, children, submit, className = '', btnClass = 'btn btn-solid', resetOnOk = false }: { action: (s: State, f: FormData) => Promise<State>; children: React.ReactNode; submit: string; className?: string; btnClass?: string; resetOnOk?: boolean }) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className={className} key={resetOnOk && state?.ok ? 'ok' + Date.now() : undefined}>
      {children}
      {state?.error && <p role="alert" className="mt-3 rounded-md bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p role="status" className="mt-3 rounded-md bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{state.ok}</p>}
      <button className={`${btnClass} mt-4`} disabled={pending}>{pending ? 'Working…' : submit}</button>
    </form>
  );
}
