'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { getAccount } from '@/lib/account';
import { PLANS, PAID } from '@/lib/plans';
import { parseCSV, validate, SAMPLE_TASKS, type TaskIn } from '@/lib/engine';

export type State = { error?: string; ok?: string } | undefined;
async function ctx() {
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  return { sb, user };
}
const rowOf = (t: TaskIn, project_id: string, user_id: string, position: number) => ({
  project_id, user_id, code: t.code, name: t.name, owner: t.owner ?? null, duration: t.duration, optimistic: t.optimistic ?? null, pessimistic: t.pessimistic ?? null,
  min_duration: t.minDuration ?? null, crash_cost_per_day: t.crashCost ?? 0, predecessors: t.preds, percent_complete: t.percent ?? 0, position,
});

async function checkProjectQuota(sb: Awaited<ReturnType<typeof ctx>>['sb'], userId: string) {
  const acct = await getAccount(sb, userId);
  const { count } = await sb.from('tlt_projects').select('id', { count: 'exact', head: true }).eq('user_id', userId).neq('status', 'completed');
  if ((count ?? 0) >= acct.plan.projects) return `Your ${acct.plan.name} plan allows ${acct.plan.projects} active project${acct.plan.projects > 1 ? 's' : ''}. Complete or delete one, or upgrade in Billing.`;
  return null;
}

const ProjectSchema = z.object({
  name: z.string().trim().min(2, 'Give the project a name.').max(120),
  client: z.string().trim().max(120).optional(),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a start date.'),
  deadline: z.string().optional(),
  daily_burn: z.coerce.number().min(0).max(1e7).default(0),
});

export async function createProject(_: State, fd: FormData): Promise<State> {
  const { sb, user } = await ctx();
  const p = ProjectSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  if (p.data.deadline && p.data.deadline < p.data.start_date) return { error: 'The deadline cannot be before the start date.' };
  const quota = await checkProjectQuota(sb, user.id); if (quota) return { error: quota };

  const file = fd.get('file') as File | null; let tasks: TaskIn[] = [];
  if (file && file.size > 0) {
    if (file.size > 2_000_000) return { error: 'CSV files must be under 2 MB.' };
    if (!/\.csv$/i.test(file.name)) return { error: 'Please upload a .csv file.' };
    const parsed = parseCSV(await file.text());
    if (parsed.errors.length) return { error: parsed.errors[0] };
    const errs = validate(parsed.tasks); if (errs.length) return { error: errs[0] };
    const acct = await getAccount(sb, user.id);
    if (parsed.tasks.length > acct.plan.tasksPerProject) return { error: `Your plan allows ${acct.plan.tasksPerProject} tasks per project (file has ${parsed.tasks.length}).` };
    tasks = parsed.tasks;
  }
  const { data: proj, error } = await sb.from('tlt_projects').insert({ user_id: user.id, name: p.data.name, client: p.data.client || null, start_date: p.data.start_date, deadline: p.data.deadline || null, daily_burn: p.data.daily_burn }).select('id').single();
  if (error || !proj) return { error: 'Could not create the project. Has the database migration been applied?' };
  if (tasks.length) {
    const { error: te } = await sb.from('tlt_tasks').insert(tasks.map((t, i) => rowOf(t, proj.id, user.id, i)));
    if (te) return { error: 'Project created but tasks failed to save: ' + te.message };
    const buf = Buffer.from(await file!.arrayBuffer());
    await sb.storage.from('tlt-project-files').upload(`${user.id}/${proj.id}/${Date.now()}-${file!.name.replace(/[^\w.\-]/g, '_')}`, buf, { contentType: 'text/csv' });
  }
  revalidatePath('/app'); redirect(`/app/projects/${proj.id}`);
}

export async function loadSample(): Promise<void> {
  const { sb, user } = await ctx();
  const quota = await checkProjectQuota(sb, user.id); if (quota) redirect('/app/billing?notice=' + encodeURIComponent(quota));
  const start = new Date().toISOString().slice(0, 10); const dl = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
  const { data: proj } = await sb.from('tlt_projects').insert({ user_id: user.id, name: 'Sample: Website build', client: 'Acme Co (sample)', start_date: start, deadline: dl, daily_burn: 2500, description: 'Sample 11-task website build.' }).select('id').single();
  if (!proj) redirect('/app/projects?error=db');
  await sb.from('tlt_tasks').insert(SAMPLE_TASKS.map((t, i) => rowOf(t, proj.id, user.id, i)));
  revalidatePath('/app'); redirect(`/app/projects/${proj.id}`);
}

export async function deleteProject(fd: FormData): Promise<void> {
  const { sb, user } = await ctx(); const id = String(fd.get('id'));
  const { data: files } = await sb.storage.from('tlt-project-files').list(`${user.id}/${id}`);
  if (files?.length) await sb.storage.from('tlt-project-files').remove(files.map(f => `${user.id}/${id}/${f.name}`));
  await sb.from('tlt_projects').delete().eq('id', id);
  revalidatePath('/app'); redirect('/app/projects');
}

const TaskSchema = z.object({
  code: z.string().trim().min(1, 'Task ID is required.').max(20), name: z.string().trim().min(1, 'Task name is required.').max(160),
  duration: z.coerce.number().min(0, 'Duration must be ≥ 0.').max(3650),
  preds: z.string().optional(), owner: z.string().max(80).optional(),
  optimistic: z.string().optional(), pessimistic: z.string().optional(), min_duration: z.string().optional(), crash_cost: z.string().optional(), percent: z.string().optional(),
});
const n = (v?: string) => (v && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : null);

export async function saveTask(_: State, fd: FormData): Promise<State> {
  const { sb, user } = await ctx(); const projectId = String(fd.get('project_id')); const taskId = fd.get('task_id') ? String(fd.get('task_id')) : null;
  const t = TaskSchema.safeParse(Object.fromEntries(fd)); if (!t.success) return { error: t.error.issues[0].message };
  const d = t.data;
  if (n(d.optimistic) != null && n(d.optimistic)! > d.duration) return { error: 'Optimistic cannot exceed the likely duration.' };
  if (n(d.pessimistic) != null && n(d.pessimistic)! < d.duration) return { error: 'Pessimistic cannot be below the likely duration.' };
  if (n(d.min_duration) != null && n(d.min_duration)! > d.duration) return { error: 'Fastest duration cannot exceed the likely duration.' };
  const { data: all } = await sb.from('tlt_tasks').select('*').eq('project_id', projectId).order('position');
  const acct = await getAccount(sb, user.id);
  if (!taskId && (all?.length ?? 0) >= acct.plan.tasksPerProject) return { error: `Your ${acct.plan.name} plan allows ${acct.plan.tasksPerProject} tasks per project.` };
  const preds = (d.preds ?? '').split(/[;,\s]+/).map(s => s.trim()).filter(Boolean);
  const cand: TaskIn[] = (all ?? []).filter(r => r.id !== taskId).map(r => ({ code: r.code, name: r.name, duration: Number(r.duration), preds: r.predecessors ?? [] }));
  cand.push({ code: d.code, name: d.name, duration: d.duration, preds });
  const errs = validate(cand); if (errs.length) return { error: errs[0] };
  const row = { code: d.code, name: d.name, owner: d.owner || null, duration: d.duration, optimistic: n(d.optimistic), pessimistic: n(d.pessimistic), min_duration: n(d.min_duration), crash_cost_per_day: n(d.crash_cost) ?? 0, predecessors: preds, percent_complete: Math.min(100, Math.max(0, n(d.percent) ?? 0)) };
  const res = taskId ? await sb.from('tlt_tasks').update(row).eq('id', taskId) : await sb.from('tlt_tasks').insert({ ...row, project_id: projectId, user_id: user.id, position: all?.length ?? 0 });
  if (res.error) return { error: res.error.code === '23505' ? `Task ID "${d.code}" already exists in this project.` : 'Could not save the task.' };
  revalidatePath(`/app/projects/${projectId}`); return { ok: 'Saved' };
}

export async function deleteTask(fd: FormData): Promise<void> {
  const { sb } = await ctx(); const id = String(fd.get('id')), pid = String(fd.get('project_id')), code = String(fd.get('code'));
  await sb.from('tlt_tasks').delete().eq('id', id);
  const { data: rest } = await sb.from('tlt_tasks').select('id,predecessors').eq('project_id', pid);
  for (const r of rest ?? []) if ((r.predecessors ?? []).includes(code)) await sb.from('tlt_tasks').update({ predecessors: r.predecessors.filter((p: string) => p !== code) }).eq('id', r.id);
  revalidatePath(`/app/projects/${pid}`);
}

export async function importTasks(_: State, fd: FormData): Promise<State> {
  const { sb, user } = await ctx(); const pid = String(fd.get('project_id')); const file = fd.get('file') as File | null;
  if (!file || file.size === 0) return { error: 'Choose a CSV file.' };
  if (file.size > 2_000_000 || !/\.csv$/i.test(file.name)) return { error: 'Upload a .csv file under 2 MB.' };
  const parsed = parseCSV(await file.text()); if (parsed.errors.length) return { error: parsed.errors[0] };
  const errs = validate(parsed.tasks); if (errs.length) return { error: errs[0] };
  const acct = await getAccount(sb, user.id);
  if (parsed.tasks.length > acct.plan.tasksPerProject) return { error: `Your plan allows ${acct.plan.tasksPerProject} tasks per project.` };
  await sb.from('tlt_tasks').delete().eq('project_id', pid);
  const { error } = await sb.from('tlt_tasks').insert(parsed.tasks.map((t, i) => rowOf(t, pid, user.id, i)));
  if (error) return { error: 'Import failed: ' + error.message };
  await sb.storage.from('tlt-project-files').upload(`${user.id}/${pid}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, '_')}`, Buffer.from(await file.arrayBuffer()), { contentType: 'text/csv' });
  revalidatePath(`/app/projects/${pid}`); return { ok: `Imported ${parsed.tasks.length} tasks (previous tasks replaced).` };
}

export async function markAllRead(): Promise<void> { const { sb, user } = await ctx(); await sb.from('tlt_notifications').update({ read: true }).eq('user_id', user.id).eq('read', false); revalidatePath('/app', 'layout'); }

export async function submitClaim(_: State, fd: FormData): Promise<State> {
  const { sb, user } = await ctx();
  const plan = String(fd.get('plan')); const reference = String(fd.get('reference') ?? '').trim();
  if (!(PAID as string[]).includes(plan)) return { error: 'Choose a plan.' };
  if (reference.length < 4 || reference.length > 80) return { error: 'Enter the order reference from your Selar receipt.' };
  const { error } = await sb.from('tlt_payment_claims').insert({ user_id: user.id, plan, reference });
  if (error) return { error: 'Could not record the claim.' };
  revalidatePath('/app/billing'); return { ok: `Recorded. We’ll activate your ${PLANS[plan as keyof typeof PLANS].name} plan once the payment is verified.` };
}

export async function updateProfile(_: State, fd: FormData): Promise<State> {
  const { sb, user } = await ctx();
  const p = z.object({ full_name: z.string().trim().max(120), company: z.string().trim().max(160), job_role: z.string().trim().max(120) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: 'Please check your details.' };
  const { error } = await sb.from('tlt_profiles').upsert({ id: user.id, email: user.email, ...p.data });
  if (error) return { error: 'Could not save your profile.' };
  revalidatePath('/app', 'layout'); return { ok: 'Profile saved.' };
}
