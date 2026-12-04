import Link from 'next/link';
import { Plus, FolderKanban, Gauge, Activity, AlertTriangle } from 'lucide-react';
import { supabaseServer } from '@/lib/supabase/server';
import { getAccount } from '@/lib/account';
import { loadSample } from './actions';
import { cpm, diffDays, addDays, type TaskIn } from '@/lib/engine';
export const metadata = { title: 'Dashboard' };

export default async function Dashboard() {
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  const [acct, { data: projects, error }, { data: tasks }, { data: recent }, { data: prof }] = await Promise.all([
    getAccount(sb, user!.id),
    sb.from('tlt_projects').select('*').order('created_at', { ascending: false }),
    sb.from('tlt_tasks').select('project_id,code,name,duration,predecessors'),
    sb.from('tlt_analyses').select('id,kind,created_at,project_id,tlt_projects(name)').order('created_at', { ascending: false }).limit(6),
    sb.from('tlt_profiles').select('full_name').eq('id', user!.id).maybeSingle(),
  ]);
  if (error) return <SetupNotice />;
  const rows = (projects ?? []).map(p => {
    const ts: TaskIn[] = (tasks ?? []).filter(t => t.project_id === p.id).map(t => ({ code: t.code, name: t.name, duration: Number(t.duration), preds: t.predecessors ?? [] }));
    let dur: number | null = null; try { if (ts.length) dur = cpm(ts).duration; } catch { /* invalid network */ }
    const finish = dur != null ? addDays(p.start_date, dur) : null;
    const slack = finish && p.deadline ? diffDays(finish, p.deadline) : null;
    return { p, n: ts.length, dur, finish, slack };
  });
  const risky = rows.filter(r => r.slack != null && r.slack < 0).length;
  const name = prof?.full_name || user!.email?.split('@')[0];
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl">Welcome, {name}</h1><p className="mt-1 text-ink-3">Your portfolio at a glance.</p></div>
        <div className="flex gap-3"><Link href="/app/projects/new" className="btn btn-primary btn-sm"><Plus size={16} />New project</Link></div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[[FolderKanban, 'Active projects', `${rows.filter(r => r.p.status === 'active').length} / ${acct.plan.projects}`], [Gauge, 'Credits left', `${acct.remaining} of ${acct.plan.credits}`], [AlertTriangle, 'Past deadline', String(risky)], [Activity, 'Plan', acct.plan.name]].map(([I, l, v]) => { const Icon = I as typeof Gauge; return (
          <div key={l as string} className="card p-6"><div className="flex items-center gap-2 text-sm font-semibold text-ink-3"><Icon size={16} className="text-brand" />{l as string}</div><div className="mt-3 text-3xl font-bold text-ink-2">{v as string}</div></div>); })}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#e8ecf5] p-5"><h2 className="text-lg">Portfolio health</h2><Link href="/app/projects" className="text-sm font-bold text-brand">All projects →</Link></div>
          {rows.length === 0 ? (
            <div className="p-10 text-center"><p className="text-ink-3">No projects yet. Load the sample to see every feature working, or start your own.</p>
              <div className="mt-5 flex justify-center gap-3"><form action={loadSample}><button className="btn btn-solid btn-sm">Load sample project</button></form><Link href="/app/projects/new" className="btn btn-outline btn-sm">Create project</Link></div></div>
          ) : (
            <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-paper text-ink-3"><tr><th className="p-4">Project</th><th className="p-4">Tasks</th><th className="p-4">Duration</th><th className="p-4">Finish</th><th className="p-4">Vs deadline</th></tr></thead><tbody>
              {rows.map(({ p, n, dur, finish, slack }) => (
                <tr key={p.id} className="border-t border-[#eef1f8] hover:bg-paper"><td className="p-4"><Link href={`/app/projects/${p.id}`} className="font-bold text-ink-2 hover:text-brand">{p.name}</Link><div className="text-xs text-ink-mute">{p.client}</div></td><td className="p-4">{n}</td><td className="p-4">{dur != null ? `${dur} d` : '—'}</td><td className="p-4">{finish ?? '—'}</td>
                  <td className="p-4">{slack == null ? '—' : <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${slack < 0 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{slack < 0 ? `${-slack} d late` : `${slack} d spare`}</span>}</td></tr>))}
            </tbody></table></div>
          )}
        </section>
        <section className="card p-5"><h2 className="text-lg">Recent analyses</h2>
          {(recent ?? []).length === 0 ? <p className="mt-4 text-sm text-ink-3">Nothing run yet.</p> : <ul className="mt-4 space-y-3">{(recent ?? []).map(a => (
            <li key={a.id}><Link href={`/app/projects/${a.project_id}?tab=${a.kind}`} className="flex items-center justify-between rounded-lg p-3 hover:bg-paper"><span><b className="capitalize text-ink-2">{a.kind}</b><span className="block text-xs text-ink-mute">{(a.tlt_projects as unknown as { name: string } | null)?.name}</span></span><span className="text-xs text-ink-mute">{new Date(a.created_at).toLocaleDateString()}</span></Link></li>))}</ul>}
        </section>
      </div>
    </div>
  );
}

function SetupNotice() {
  return (
    <div className="mx-auto max-w-2xl card p-10"><h1 className="text-2xl">One-time database setup needed</h1>
      <p className="mt-3 leading-7">Sign-in works, but the application tables don’t exist in this Supabase project yet. Open <b>Supabase → SQL Editor</b>, paste the contents of <code className="rounded bg-paper-2 px-1.5">supabase/migrations/003_tlt_schema.sql</code> from the repository and click <b>Run</b>. Then refresh this page.</p></div>
  );
}
