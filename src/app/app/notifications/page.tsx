import { supabaseServer } from '@/lib/supabase/server';
import { markAllRead } from '../actions';
export const metadata = { title: 'Notifications' };
export default async function Notifications() {
  const sb = await supabaseServer();
  const { data } = await sb.from('tlt_notifications').select('*').order('created_at', { ascending: false }).limit(50);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between"><h1 className="text-3xl">Notifications</h1><form action={markAllRead}><button className="btn btn-outline btn-sm">Mark all read</button></form></div>
      <div className="mt-8 space-y-3">
        {(data ?? []).map(n => <div key={n.id} className={`card p-5 ${n.read ? 'opacity-70' : 'border-l-4 border-brand'}`}><div className="flex justify-between gap-4"><b className="text-ink-2">{n.title}</b><span className="text-xs text-ink-mute">{new Date(n.created_at).toLocaleString()}</span></div>{n.body && <p className="mt-1 text-sm text-ink-3">{n.body}</p>}</div>)}
        {(data ?? []).length === 0 && <div className="card p-12 text-center text-ink-3">You’re all caught up.</div>}
      </div>
    </div>
  );
}
