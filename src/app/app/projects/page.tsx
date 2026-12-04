import Link from 'next/link';
import { Plus } from 'lucide-react';
import { supabaseServer } from '@/lib/supabase/server';
import { loadSample } from '../actions';
export const metadata = { title: 'Projects' };
export default async function Projects() {
  const sb = await supabaseServer();
  const { data: projects } = await sb.from('tlt_projects').select('id,name,client,status,start_date,deadline,created_at').order('created_at', { ascending: false });
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl">Projects</h1><div className="flex gap-3"><form action={loadSample}><button className="btn btn-outline btn-sm">Load sample</button></form><Link href="/app/projects/new" className="btn btn-primary btn-sm"><Plus size={16} />New project</Link></div></div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {(projects ?? []).map(p => (
          <Link key={p.id} href={`/app/projects/${p.id}`} className="card block p-6 transition hover:-translate-y-1"><div className="flex items-start justify-between"><h2 className="text-lg">{p.name}</h2><span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-bold capitalize text-brand">{p.status.replace('_', ' ')}</span></div><p className="mt-1 text-sm text-ink-mute">{p.client || 'No client'}</p><div className="mt-5 text-xs text-ink-3">Starts {p.start_date}{p.deadline ? ` · Deadline ${p.deadline}` : ''}</div></Link>))}
        {(projects ?? []).length === 0 && <div className="card col-span-full p-12 text-center text-ink-3">No projects yet — create one or load the sample.</div>}
      </div>
    </div>
  );
}
