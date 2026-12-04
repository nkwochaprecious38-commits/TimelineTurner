import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { getAccount } from '@/lib/account';
import { CREDIT_COST } from '@/lib/plans';
import { briefing, aiConfigured } from '@/lib/ai';
import { cpm, forecast, quality, tune, validate, diffDays, type TaskIn } from '@/lib/engine';

const Body = z.object({ kind: z.enum(['analyze', 'forecast', 'tune']), ai: z.boolean().optional() });

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const { kind, ai } = body.data;

  const { data: project } = await sb.from('tlt_projects').select('*').eq('id', id).maybeSingle();
  if (!project) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  const { data: rows } = await sb.from('tlt_tasks').select('*').eq('project_id', id).order('position');
  const tasks: TaskIn[] = (rows ?? []).map(r => ({ code: r.code, name: r.name, duration: Number(r.duration), optimistic: r.optimistic, pessimistic: r.pessimistic, minDuration: r.min_duration, crashCost: r.crash_cost_per_day, preds: r.predecessors ?? [], percent: r.percent_complete, owner: r.owner }));
  if (!tasks.length) return NextResponse.json({ error: 'Add at least one task first.' }, { status: 400 });
  const errs = validate(tasks);
  if (errs.length) return NextResponse.json({ error: errs[0], errors: errs }, { status: 422 });

  const acct = await getAccount(sb, user.id);
  if (tasks.length > acct.plan.tasksPerProject) return NextResponse.json({ error: `Your ${acct.plan.name} plan allows ${acct.plan.tasksPerProject} tasks per project.` }, { status: 403 });
  if (kind === 'tune' && acct.planId === 'free') return NextResponse.json({ error: 'Tune scenarios are part of paid plans. See Billing.' }, { status: 403 });
  const wantAI = !!ai;
  if (wantAI && !acct.plan.ai) return NextResponse.json({ error: 'AI briefings are part of paid plans. See Billing.' }, { status: 403 });
  const cost = CREDIT_COST[kind] + (wantAI ? CREDIT_COST.ai : 0);
  if (acct.remaining < cost) return NextResponse.json({ error: `Not enough credits (${acct.remaining} left, ${cost} needed). Upgrade or wait for the monthly reset.` }, { status: 402 });

  const deadlineDays = project.deadline ? diffDays(project.start_date, project.deadline) : null;
  const base = cpm(tasks);
  let result: Record<string, unknown>;
  if (kind === 'analyze') {
    const q = quality(base);
    result = { duration: base.duration, criticalPath: base.criticalPath, quality: q, tasks: base.tasks.map(({ code, name, es, ef, ls, lf, float, critical, preds }) => ({ code, name, es, ef, ls, lf, float, critical, preds })), deadlineDays };
  } else if (kind === 'forecast') {
    result = { ...forecast(tasks, 3000, deadlineDays), deadlineDays, criticalPath: base.criticalPath };
  } else {
    result = { ...tune(tasks, Number(project.daily_burn) || 0), dailyBurn: Number(project.daily_burn) || 0, criticalPath: base.criticalPath, deadlineDays };
  }

  let ai_summary: unknown = null; let aiError: string | null = null;
  if (wantAI) {
    if (!aiConfigured()) aiError = 'AI is not configured on this deployment.';
    else {
      const slim = kind === 'analyze' ? { kind, project: project.name, duration: base.duration, deadlineDays, criticalPath: base.criticalPath, quality: result.quality, lowFloat: base.tasks.filter(t => t.float > 0 && t.float <= 3).map(t => t.code) }
        : { kind, project: project.name, deadlineDays, ...(result as object), histogram: undefined, tasks: undefined, frontier: undefined };
      const r = await briefing(slim);
      if (r.ok) ai_summary = r.data; else aiError = r.error;
    }
  }
  const charged = aiError ? CREDIT_COST[kind] : cost; // no AI charge when the AI step failed

  const { data: saved, error } = await sb.from('tlt_analyses').insert({ project_id: id, user_id: user.id, kind, result, ai_summary }).select('id').single();
  if (error) return NextResponse.json({ error: 'Could not save the analysis. Has the database migration been applied?' }, { status: 500 });
  await sb.from('tlt_usage_events').insert({ user_id: user.id, kind: wantAI && !aiError ? `${kind}+ai` : kind, credits: charged });
  if (kind === 'forecast' && deadlineDays != null && (result as { probOnTime: number }).probOnTime < 50)
    await sb.from('tlt_notifications').insert({ user_id: user.id, title: `${project.name}: deadline at risk`, body: `Only ${(result as { probOnTime: number }).probOnTime}% of simulated outcomes finish by the deadline.` });
  return NextResponse.json({ id: saved.id, charged, aiError });
}
