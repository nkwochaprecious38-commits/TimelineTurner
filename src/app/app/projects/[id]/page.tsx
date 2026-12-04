import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Trash2, Pencil, Download, Sparkles } from 'lucide-react';
import { supabaseServer } from '@/lib/supabase/server';
import { getAccount } from '@/lib/account';
import ActionForm from '@/components/ActionForm';
import Gantt from '@/components/Gantt';
import RunPanel from '@/components/RunPanel';
import { Histogram, Frontier } from '@/components/Charts';
import { saveTask, deleteTask, deleteProject, importTasks } from '../../actions';
import { cpm, validate, addDays, diffDays, type TaskIn } from '@/lib/engine';
import type { Briefing } from '@/lib/ai';

const TABS = ['tasks', 'gantt', 'analyze', 'forecast', 'tune', 'files'] as const;
type Row = { id: string; code: string; name: string; owner: string | null; duration: number; optimistic: number | null; pessimistic: number | null; min_duration: number | null; crash_cost_per_day: number; predecessors: string[]; percent_complete: number };

function TaskFields({ t }: { t?: Row }) {
  return (
    <div className="grid gap-3 sm:grid-cols-6">
      <div><label className="label">ID</label><input name="code" required defaultValue={t?.code} className="input" placeholder="A" /></div>
      <div className="sm:col-span-3"><label className="label">Task name</label><input name="name" required defaultValue={t?.name} className="input" /></div>
      <div><label className="label">Days</label><input name="duration" type="number" min="0" step="any" required defaultValue={t?.duration} className="input" /></div>
      <div><label className="label">Owner</label><input name="owner" defaultValue={t?.owner ?? ''} className="input" /></div>
      <div className="sm:col-span-2"><label className="label">Predecessors</label><input name="preds" defaultValue={t?.predecessors?.join('; ')} className="input" placeholder="A; B" /></div>
      <div><label className="label">Optimistic</label><input name="optimistic" type="number" min="0" step="any" defaultValue={t?.optimistic ?? ''} className="input" /></div>
      <div><label className="label">Pessimistic</label><input name="pessimistic" type="number" min="0" step="any" defaultValue={t?.pessimistic ?? ''} className="input" /></div>
      <div><label className="label">Fastest days</label><input name="min_duration" type="number" min="0" step="any" defaultValue={t?.min_duration ?? ''} className="input" /></div>
      <div><label className="label">Crash $/day</label><input name="crash_cost" type="number" min="0" step="any" defaultValue={t?.crash_cost_per_day || ''} className="input" /></div>
      <div><label className="label">% done</label><input name="percent" type="number" min="0" max="100" defaultValue={t?.percent_complete || ''} className="input" /></div>
    </div>
  );
}

function Briefing({ b }: { b: Briefing }) {
  return (
    <div className="card mt-6 border-l-4 border-brand p-6"><div className="flex items-center gap-2 text-sm font-bold text-brand"><Sparkles size={16} />AI briefing</div>
      <h3 className="mt-2 text-xl">{b.headline}</h3><p className="mt-2 leading-7">{b.summary}</p>
      {b.risks.length > 0 && <><h4 className="mt-5 text-sm uppercase tracking-wide text-ink-3">Risks</h4><ul className="mt-2 space-y-2">{b.risks.map(r => <li key={r.title} className="rounded-lg bg-paper p-3 text-sm"><span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-bold uppercase ${r.severity === 'high' ? 'bg-red-100 text-red-700' : r.severity === 'medium' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>{r.severity}</span><b>{r.title}</b> — {r.why}</li>)}</ul></>}
      {b.actions.length > 0 && <><h4 className="mt-5 text-sm uppercase tracking-wide text-ink-3">Recommended actions</h4><ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">{b.actions.map(a => <li key={a.title}><b>{a.title}</b> — {a.detail}</li>)}</ol></>}
      <h4 className="mt-5 text-sm uppercase tracking-wide text-ink-3">Client-safe note</h4><p className="mt-2 rounded-lg bg-brand-soft p-4 text-sm leading-7">{b.clientNote}</p>
    </div>
  );
}
const Stat = ({ l, v, s }: { l: string; v: string | number; s?: string }) => <div className="card p-5"><div className="text-sm font-semibold text-ink-3">{l}</div><div className="mt-2 text-3xl font-bold text-ink-2">{v}</div>{s && <div className="mt-1 text-xs text-ink-mute">{s}</div>}</div>;

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params; const { tab: t } = await searchParams;
  const tab = (TABS as readonly string[]).includes(t ?? '') ? (t as typeof TABS[number]) : 'tasks';
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  const { data: project } = await sb.from('tlt_projects').select('*').eq('id', id).maybeSingle(); if (!project) notFound();
  const [{ data: rows }, { data: analyses }, acct, { data: files }] = await Promise.all([
    sb.from('tlt_tasks').select('*').eq('project_id', id).order('position'),
    sb.from('tlt_analyses').select('*').eq('project_id', id).order('created_at', { ascending: false }).limit(30),
    getAccount(sb, user!.id),
    sb.storage.from('tlt-project-files').list(`${user!.id}/${id}`),
  ]);
  const tasks: Row[] = (rows ?? []) as Row[];
  const tin: TaskIn[] = tasks.map(r => ({ code: r.code, name: r.name, duration: Number(r.duration), preds: r.predecessors ?? [], percent: r.percent_complete }));
  const errs = validate(tin); const base = !errs.length && tin.length ? cpm(tin) : null;
  const deadlineDays = project.deadline ? diffDays(project.start_date, project.deadline) : null;
  const latest = (k: string) => (analyses ?? []).find(a => a.kind === k);
  const signed = await Promise.all((files ?? []).map(async f => ({ name: f.name, url: (await sb.storage.from('tlt-project-files').createSignedUrl(`${user!.id}/${id}/${f.name}`, 300)).data?.signedUrl })));

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/app/projects" className="text-sm font-semibold text-brand">← Projects</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-3xl">{project.name}</h1><p className="mt-1 text-ink-3">{project.client || 'No client'} · starts {project.start_date}{project.deadline ? ` · deadline ${project.deadline}` : ''}{Number(project.daily_burn) > 0 ? ` · $${Number(project.daily_burn).toLocaleString()}/day delay cost` : ''}</p></div>
        <form action={deleteProject}><input type="hidden" name="id" value={id} /><button className="btn btn-outline btn-sm !border-red-300 text-red-700 hover:!bg-red-600 hover:!text-white"><Trash2 size={14} />Delete</button></form>
      </div>
      <div className="mt-6"><RunPanel projectId={id} remaining={acct.remaining} aiAllowed={acct.plan.ai} tuneAllowed={acct.planId !== 'free'} hasTasks={!!base} /></div>
      {errs.length > 0 && <p role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">Fix before running: {errs[0]}</p>}
      {base && <div className="mt-6 grid gap-4 sm:grid-cols-3"><Stat l="Critical path" v={`${base.duration} days`} s={base.criticalPath.join(' → ')} /><Stat l="Projected finish" v={addDays(project.start_date, base.duration)} /><Stat l="Vs deadline" v={deadlineDays == null ? '—' : deadlineDays - base.duration >= 0 ? `${deadlineDays - base.duration} d spare` : `${base.duration - deadlineDays} d late`} s="Baseline, no uncertainty" /></div>}

      <nav className="mt-8 flex gap-1 overflow-x-auto border-b border-[#d9deea]" aria-label="Project sections">{TABS.map(k => <Link key={k} href={`?tab=${k}`} className={`whitespace-nowrap border-b-4 px-4 py-3 text-[15px] font-bold capitalize ${tab === k ? 'border-brand text-ink-2' : 'border-transparent text-ink-mute hover:text-ink-2'}`}>{k}</Link>)}</nav>

      <div className="mt-8">
        {tab === 'tasks' && (<>
          <div className="card overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-paper text-ink-3"><tr><th className="p-3">ID</th><th className="p-3">Task</th><th className="p-3">Days</th><th className="p-3">Predecessors</th><th className="p-3">Owner</th><th className="p-3">Float</th><th className="p-3" /></tr></thead><tbody>
            {tasks.map(r => { const c = base?.tasks.find(x => x.code === r.code); return (
              <tr key={r.id} className="border-t border-[#eef1f8] align-top"><td className="p-3 font-bold">{r.code}</td><td className="p-3">{r.name}</td><td className="p-3">{r.duration}</td><td className="p-3">{r.predecessors?.join(', ') || '—'}</td><td className="p-3">{r.owner || '—'}</td><td className="p-3">{c ? <span className={c.critical ? 'font-bold text-red-600' : ''}>{c.critical ? 'Critical' : `${c.float} d`}</span> : '—'}</td>
                <td className="p-3"><div className="flex justify-end gap-2"><details className="relative"><summary className="btn btn-outline btn-sm cursor-pointer list-none !px-2.5"><Pencil size={14} /><span className="sr-only">Edit {r.code}</span></summary>
                  <div className="fixed inset-x-4 top-24 z-40 mx-auto max-w-3xl rounded-xl bg-white p-6 shadow-card ring-1 ring-black/10"><h3 className="mb-4 text-lg">Edit task {r.code}</h3><ActionForm action={saveTask} submit="Save changes"><input type="hidden" name="project_id" value={id} /><input type="hidden" name="task_id" value={r.id} /><TaskFields t={r} /></ActionForm></div></details>
                  <form action={deleteTask}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="project_id" value={id} /><input type="hidden" name="code" value={r.code} /><button className="btn btn-outline btn-sm !px-2.5 !border-red-300 text-red-700 hover:!bg-red-600 hover:!text-white" aria-label={`Delete ${r.code}`}><Trash2 size={14} /></button></form></div></td></tr>); })}
            {tasks.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-ink-3">No tasks yet. Add one below or import a CSV.</td></tr>}
          </tbody></table></div>
          <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="card p-6"><h2 className="mb-4 text-lg">Add a task</h2><ActionForm action={saveTask} submit="Add task" resetOnOk><input type="hidden" name="project_id" value={id} /><TaskFields /></ActionForm></div>
            <div className="card p-6"><h2 className="mb-4 text-lg">Import CSV</h2><ActionForm action={importTasks} submit="Import & replace tasks" btnClass="btn btn-outline"><input type="hidden" name="project_id" value={id} /><input type="file" name="file" accept=".csv,text/csv" className="input !p-2.5" /><p className="mt-2 text-xs text-ink-mute">Replaces all current tasks. Required columns: id, name, duration, predecessors.</p></ActionForm></div>
          </div>
        </>)}

        {tab === 'gantt' && (base ? <div className="card p-6"><Gantt tasks={base.tasks} total={base.duration} start={project.start_date} /></div> : <Empty>Add valid tasks to see the Gantt chart.</Empty>)}

        {tab === 'analyze' && (() => { const a = latest('analyze'); if (!a) return <Empty>Run <b>Analyze</b> to save a critical-path and schedule-quality snapshot.</Empty>; const r = a.result; return (<>
          <div className="grid gap-4 sm:grid-cols-3"><Stat l="Quality score" v={`${r.quality.score}%`} s={`${r.quality.checks.filter((c: { pass: boolean }) => c.pass).length} of ${r.quality.checks.length} checks pass`} /><Stat l="Duration" v={`${r.duration} days`} /><Stat l="Critical tasks" v={r.criticalPath.length} s={r.criticalPath.join(' → ')} /></div>
          <div className="card mt-6 overflow-hidden"><table className="w-full text-left text-sm"><thead className="bg-paper text-ink-3"><tr><th className="p-3">Check</th><th className="p-3">Result</th><th className="p-3">Threshold</th><th className="p-3">Details</th></tr></thead><tbody>
            {r.quality.checks.map((c: { id: string; label: string; value: number; threshold: string; pass: boolean; detail: string; offenders: string[] }) => <tr key={c.id} className="border-t border-[#eef1f8] align-top"><td className="p-3 font-bold">{c.label}</td><td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${c.pass ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{c.pass ? 'Pass' : 'Fail'} · {c.value}%</span></td><td className="p-3">{c.threshold}</td><td className="p-3 text-ink-3">{c.detail}{c.offenders.length > 0 && <div className="mt-1 font-semibold text-ink-2">Tasks: {c.offenders.join(', ')}</div>}</td></tr>)}
          </tbody></table></div>
          {a.ai_summary && <Briefing b={a.ai_summary} />}<p className="mt-3 text-xs text-ink-mute">Run {new Date(a.created_at).toLocaleString()}</p></>); })()}

        {tab === 'forecast' && (() => { const a = latest('forecast'); if (!a) return <Empty>Run <b>Forecast</b> to simulate 3,000 possible outcomes.</Empty>; const r = a.result; return (<>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat l="P50 (coin-flip)" v={`${r.p50} d`} /><Stat l="P80 (safe promise)" v={`${r.p80} d`} s={addDays(project.start_date, r.p80)} /><Stat l="P90 (conservative)" v={`${r.p90} d`} /><Stat l="On time by deadline" v={r.probOnTime == null ? '—' : `${r.probOnTime}%`} s={r.deadlineDays != null ? `deadline = day ${r.deadlineDays}` : 'Set a deadline to see this'} /></div>
          <div className="card mt-6 p-6"><h3 className="mb-3 text-lg">Distribution of simulated finish durations</h3><Histogram data={r.histogram} baseline={r.deterministic} deadline={r.deadlineDays} /></div>
          <div className="card mt-6 p-6"><h3 className="mb-3 text-lg">Criticality index — how often each task drives the finish</h3><div className="space-y-2">{r.criticality.slice(0, 8).map((c: { code: string; name: string; index: number }) => <div key={c.code} className="flex items-center gap-3 text-sm"><span className="w-48 truncate">{c.code} · {c.name}</span><div className="h-3 flex-1 rounded bg-paper-2"><div className="h-3 rounded bg-brand" style={{ width: c.index + '%' }} /></div><b className="w-10 text-right">{c.index}%</b></div>)}</div></div>
          {a.ai_summary && <Briefing b={a.ai_summary} />}<p className="mt-3 text-xs text-ink-mute">{r.runs} runs · {new Date(a.created_at).toLocaleString()}</p></>); })()}

        {tab === 'tune' && (() => { const a = latest('tune'); if (!a) return <Empty>Run <b>Tune</b> (paid plans) to search compression scenarios. Set “Fastest days” and “Crash $/day” on tasks first.</Empty>; const r = a.result; return (<>
          <div className="grid gap-4 sm:grid-cols-3"><Stat l="Baseline" v={`${r.baseline.duration} days`} />{r.recommended ? <><Stat l={`Recommended: ${r.recommended.name}`} v={`${r.recommended.duration} days`} s={`${r.recommended.daysSaved} days saved`} /><Stat l="Extra cost" v={`$${r.recommended.extraCost.toLocaleString()}`} s={r.dailyBurn ? `vs $${(r.recommended.daysSaved * r.dailyBurn).toLocaleString()} of delay cost avoided` : 'Set a daily delay cost for net value'} /></> : <div className="card p-5 text-sm sm:col-span-2">{r.note}</div>}</div>
          {r.scenarios.length > 0 && <div className="mt-6 grid gap-4 md:grid-cols-3">{r.scenarios.map((s: { name: string; duration: number; extraCost: number; daysSaved: number; crashed: { code: string; name: string; days: number; cost: number }[] }) => <div key={s.name} className="card p-5"><div className="eyebrow">{s.name}</div><div className="mt-2 text-2xl font-bold text-ink-2">{s.duration} days</div><div className="text-sm text-ink-3">−{s.daysSaved} d · +${s.extraCost.toLocaleString()}</div><ul className="mt-3 space-y-1 text-xs">{s.crashed.map(c => <li key={c.code}><b>{c.code}</b> {c.name}: −{c.days}d (${c.cost.toLocaleString()})</li>)}</ul></div>)}</div>}
          {r.frontier.length > 1 && <div className="card mt-6 p-6"><h3 className="mb-3 text-lg">Time–cost frontier</h3><Frontier data={r.frontier} /></div>}
          {a.ai_summary && <Briefing b={a.ai_summary} />}<p className="mt-3 text-xs text-ink-mute">{r.note} · {new Date(a.created_at).toLocaleString()}</p></>); })()}

        {tab === 'files' && (signed.length ? <div className="card divide-y divide-[#eef1f8]">{signed.map(f => <div key={f.name} className="flex items-center justify-between p-4 text-sm"><span>{f.name.replace(/^\d+-/, '')}</span>{f.url && <a href={f.url} className="btn btn-outline btn-sm"><Download size={14} />Download</a>}</div>)}</div> : <Empty>Imported CSV files are stored privately here.</Empty>)}
      </div>
    </div>
  );
}
function Empty({ children }: { children: React.ReactNode }) { return <div className="card p-12 text-center text-ink-3">{children}</div>; }
