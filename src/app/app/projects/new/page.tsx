import ActionForm from '@/components/ActionForm';
import { createProject } from '../../actions';
export const metadata = { title: 'New project' };
export default function NewProject() {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="mx-auto max-w-2xl"><h1 className="text-3xl">New project</h1>
      <div className="card mt-8 p-8">
        <ActionForm action={createProject} submit="Create project" btnClass="btn btn-primary">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="name">Project name</label><input id="name" name="name" required className="input" placeholder="Brand refresh — Acme" /></div>
            <div><label className="label" htmlFor="client">Client</label><input id="client" name="client" className="input" /></div>
            <div><label className="label" htmlFor="daily_burn">Daily delay cost ($)</label><input id="daily_burn" name="daily_burn" type="number" min="0" step="any" defaultValue={0} className="input" /></div>
            <div><label className="label" htmlFor="start_date">Start date</label><input id="start_date" name="start_date" type="date" required defaultValue={today} className="input" /></div>
            <div><label className="label" htmlFor="deadline">Deadline (optional)</label><input id="deadline" name="deadline" type="date" className="input" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="file">Import tasks from CSV (optional)</label><input id="file" name="file" type="file" accept=".csv,text/csv" className="input !p-2.5" />
              <p className="mt-2 text-xs text-ink-mute">Columns: <code>id, name, duration, predecessors</code> (required) plus optional <code>optimistic, pessimistic, min_duration, crash_cost, owner, percent_complete</code>. Predecessors are IDs separated by <code>;</code>. The file is also stored privately with the project.</p></div>
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
