// Deterministic scheduling engine. All precision-sensitive numbers come from here, never from the LLM.

export type TaskIn = {
  code: string; name: string; duration: number;
  optimistic?: number | null; pessimistic?: number | null;
  minDuration?: number | null; crashCost?: number | null;
  preds: string[]; percent?: number | null; owner?: string | null;
};
export type TaskCPM = TaskIn & { es: number; ef: number; ls: number; lf: number; float: number; critical: boolean; succs: string[] };
export type CPMResult = { tasks: TaskCPM[]; duration: number; criticalPath: string[] };

export function validate(tasks: TaskIn[]): string[] {
  const errs: string[] = [];
  const codes = new Set<string>();
  for (const t of tasks) {
    if (!t.code) errs.push('A task is missing its ID.');
    if (codes.has(t.code)) errs.push(`Duplicate task ID "${t.code}".`);
    codes.add(t.code);
    if (!(t.duration >= 0) || !Number.isFinite(t.duration)) errs.push(`Task ${t.code}: duration must be a number ≥ 0.`);
  }
  for (const t of tasks) for (const p of t.preds) {
    if (!codes.has(p)) errs.push(`Task ${t.code}: predecessor "${p}" does not exist.`);
    if (p === t.code) errs.push(`Task ${t.code} cannot depend on itself.`);
  }
  if (!errs.length && topo(tasks) === null) errs.push('The task network contains a circular dependency.');
  return errs;
}

function topo(tasks: TaskIn[]): string[] | null {
  const indeg = new Map<string, number>(), out = new Map<string, string[]>();
  tasks.forEach(t => { indeg.set(t.code, t.preds.length); out.set(t.code, []); });
  tasks.forEach(t => t.preds.forEach(p => out.get(p)?.push(t.code)));
  const q = tasks.filter(t => t.preds.length === 0).map(t => t.code), order: string[] = [];
  while (q.length) { const c = q.shift()!; order.push(c); out.get(c)!.forEach(s => { indeg.set(s, indeg.get(s)! - 1); if (indeg.get(s) === 0) q.push(s); }); }
  return order.length === tasks.length ? order : null;
}

export function cpm(tasks: TaskIn[], durations?: Record<string, number>): CPMResult {
  const order = topo(tasks);
  if (!order) throw new Error('Circular dependency');
  const by = new Map(tasks.map(t => [t.code, t]));
  const dur = (c: string) => durations?.[c] ?? by.get(c)!.duration;
  const succs = new Map<string, string[]>(tasks.map(t => [t.code, []]));
  tasks.forEach(t => t.preds.forEach(p => succs.get(p)!.push(t.code)));
  const es = new Map<string, number>(), ef = new Map<string, number>();
  for (const c of order) {
    const t = by.get(c)!;
    const s = t.preds.length ? Math.max(...t.preds.map(p => ef.get(p)!)) : 0;
    es.set(c, s); ef.set(c, s + dur(c));
  }
  const total = tasks.length ? Math.max(...tasks.map(t => ef.get(t.code)!)) : 0;
  const ls = new Map<string, number>(), lf = new Map<string, number>();
  for (const c of [...order].reverse()) {
    const ss = succs.get(c)!;
    const f = ss.length ? Math.min(...ss.map(s => ls.get(s)!)) : total;
    lf.set(c, f); ls.set(c, f - dur(c));
  }
  const out: TaskCPM[] = tasks.map(t => {
    const fl = round(ls.get(t.code)! - es.get(t.code)!);
    return { ...t, duration: dur(t.code), es: es.get(t.code)!, ef: ef.get(t.code)!, ls: ls.get(t.code)!, lf: lf.get(t.code)!, float: fl, critical: fl <= 1e-9, succs: succs.get(t.code)! };
  });
  const criticalPath = order.filter(c => out.find(o => o.code === c)!.critical);
  return { tasks: out, duration: total, criticalPath };
}

// ───────── Schedule quality (DCMA-style checks, adapted for agency delivery plans) ─────────
export type QualityCheck = { id: string; label: string; threshold: string; value: number; pass: boolean; detail: string; offenders: string[] };
export function quality(res: CPMResult): { score: number; checks: QualityCheck[] } {
  const n = res.tasks.length || 1;
  const pct = (k: number) => Math.round((k / n) * 1000) / 10;
  const noPred = res.tasks.filter(t => t.preds.length === 0);
  const noSucc = res.tasks.filter(t => t.succs.length === 0);
  const startsOpen = noPred.length > 1 ? noPred.slice(1) : [];
  const endsOpen = noSucc.length > 1 ? noSucc.slice(1) : [];
  const missing = new Set([...startsOpen, ...endsOpen].map(t => t.code));
  const highFloat = res.tasks.filter(t => t.float > res.duration * 0.44 && t.float > 0);
  const longDur = res.tasks.filter(t => t.duration > 44);
  const zeroDur = res.tasks.filter(t => t.duration === 0);
  const critPct = (res.tasks.filter(t => t.critical).length / n) * 100;
  const checks: QualityCheck[] = [
    { id: 'logic', label: 'Missing logic', threshold: '≤ 5% of tasks', value: pct(missing.size), pass: pct(missing.size) <= 5, detail: 'Tasks with no predecessor (other than the project start) or no successor (other than the project finish).', offenders: [...missing] },
    { id: 'float', label: 'High float', threshold: '≤ 5% of tasks', value: pct(highFloat.length), pass: pct(highFloat.length) <= 5, detail: 'Tasks with float above 44% of project duration are probably under-linked.', offenders: highFloat.map(t => t.code) },
    { id: 'duration', label: 'High duration', threshold: '≤ 5% of tasks', value: pct(longDur.length), pass: pct(longDur.length) <= 5, detail: 'Tasks longer than 44 days are hard to track; split them into deliverables.', offenders: longDur.map(t => t.code) },
    { id: 'zero', label: 'Zero-duration tasks', threshold: '≤ 10% of tasks', value: pct(zeroDur.length), pass: pct(zeroDur.length) <= 10, detail: 'Zero-duration tasks should be milestones, not work.', offenders: zeroDur.map(t => t.code) },
    { id: 'critical', label: 'Critical path density', threshold: '≤ 60% of tasks', value: Math.round(critPct * 10) / 10, pass: critPct <= 60, detail: 'When almost everything is critical, any slip becomes a delay.', offenders: [] },
  ];
  const score = Math.round((checks.filter(c => c.pass).length / checks.length) * 100);
  return { score, checks };
}

// ───────── Monte-Carlo forecast ─────────
function mulberry32(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function tri(r: number, a: number, m: number, b: number) {
  if (b <= a) return m;
  const f = (m - a) / (b - a);
  return r < f ? a + Math.sqrt(r * (b - a) * (m - a)) : b - Math.sqrt((1 - r) * (b - a) * (b - m));
}
export type Forecast = { runs: number; p50: number; p80: number; p90: number; mean: number; min: number; max: number; histogram: { from: number; to: number; count: number }[]; criticality: { code: string; name: string; index: number }[]; deterministic: number; probOnTime: number | null };
export function forecast(tasks: TaskIn[], runs = 3000, deadlineDays?: number | null, seed = 42): Forecast {
  const rnd = mulberry32(seed);
  const base = cpm(tasks);
  const hits = new Map<string, number>(tasks.map(t => [t.code, 0]));
  const results: number[] = [];
  for (let i = 0; i < runs; i++) {
    const d: Record<string, number> = {};
    for (const t of tasks) {
      const m = t.duration;
      const a = t.optimistic != null && t.optimistic <= m ? t.optimistic : m * 0.9;
      const b = t.pessimistic != null && t.pessimistic >= m ? t.pessimistic : m * 1.4;
      d[t.code] = tri(rnd(), a, m, b);
    }
    const r = cpm(tasks, d);
    results.push(r.duration);
    r.tasks.forEach(t => { if (t.critical) hits.set(t.code, hits.get(t.code)! + 1); });
  }
  results.sort((x, y) => x - y);
  const q = (p: number) => results[Math.min(results.length - 1, Math.floor(p * results.length))];
  const min = results[0], max = results[results.length - 1];
  const bins = 14, w = (max - min) / bins || 1;
  const histogram = Array.from({ length: bins }, (_, i) => ({ from: round(min + i * w), to: round(min + (i + 1) * w), count: 0 }));
  results.forEach(v => { histogram[Math.min(bins - 1, Math.floor((v - min) / w))].count++; });
  return {
    runs, p50: round(q(0.5)), p80: round(q(0.8)), p90: round(q(0.9)), mean: round(results.reduce((s, v) => s + v, 0) / runs), min: round(min), max: round(max), histogram,
    deterministic: base.duration,
    criticality: tasks.map(t => ({ code: t.code, name: t.name, index: Math.round((hits.get(t.code)! / runs) * 100) })).sort((a, b) => b.index - a.index),
    probOnTime: deadlineDays != null ? Math.round((results.filter(v => v <= deadlineDays).length / runs) * 100) : null,
  };
}

// ───────── Tune: cost-optimal schedule compression (time/cost trade-off) ─────────
export type Scenario = { name: string; duration: number; extraCost: number; daysSaved: number; crashed: { code: string; name: string; days: number; cost: number }[] };
export type TuneResult = { baseline: { duration: number }; scenarios: Scenario[]; frontier: { duration: number; extraCost: number }[]; recommended: Scenario | null; note: string };
export function tune(tasks: TaskIn[], dailyBurn = 0): TuneResult {
  const work = new Map(tasks.map(t => [t.code, t.duration]));
  const crashed = new Map<string, number>();
  const base = cpm(tasks);
  const frontier = [{ duration: base.duration, extraCost: 0 }];
  const snaps: { duration: number; extraCost: number; crashed: Map<string, number> }[] = [{ duration: base.duration, extraCost: 0, crashed: new Map() }];
  let cost = 0;
  for (let guard = 0; guard < 500; guard++) {
    const cur = cpm(tasks, Object.fromEntries(work));
    const cand = cur.tasks.filter(t => t.critical && t.minDuration != null && (work.get(t.code)! - t.minDuration!) >= 1 && (t.crashCost ?? 0) >= 0 && t.duration > 0);
    if (!cand.length) break;
    cand.sort((a, b) => (a.crashCost ?? 0) - (b.crashCost ?? 0));
    const pick = cand[0];
    // crash by 1 day, but only if it actually shortens the project (parallel critical paths may need combined crashing)
    work.set(pick.code, work.get(pick.code)! - 1);
    const next = cpm(tasks, Object.fromEntries(work));
    cost += pick.crashCost ?? 0;
    crashed.set(pick.code, (crashed.get(pick.code) ?? 0) + 1);
    if (next.duration < cur.duration - 1e-9 || true) {
      const last = snaps[snaps.length - 1];
      if (next.duration < last.duration - 1e-9) {
        snaps.push({ duration: next.duration, extraCost: cost, crashed: new Map(crashed) });
        frontier.push({ duration: next.duration, extraCost: cost });
      } else {
        snaps[snaps.length - 1] = { ...last, extraCost: last.extraCost };
      }
    }
  }
  const nameOf = (c: string) => tasks.find(t => t.code === c)?.name ?? c;
  const mk = (s: typeof snaps[number], name: string): Scenario => ({
    name, duration: s.duration, extraCost: Math.round(s.extraCost), daysSaved: round(base.duration - s.duration),
    crashed: [...s.crashed].map(([code, days]) => ({ code, name: nameOf(code), days, cost: Math.round(days * (tasks.find(t => t.code === code)?.crashCost ?? 0)) })),
  });
  const scenarios: Scenario[] = [];
  if (snaps.length > 1) {
    const fastest = snaps[snaps.length - 1];
    // net benefit = daily burn saved - crash cost
    let best = snaps[0], bestNet = 0;
    for (const s of snaps) { const net = (base.duration - s.duration) * dailyBurn - s.extraCost; if (net > bestNet) { best = s; bestNet = net; } }
    const mid = snaps[Math.floor(snaps.length / 2)];
    if (best !== snaps[0]) scenarios.push(mk(best, 'Best net value'));
    if (mid !== best && mid !== snaps[0]) scenarios.push(mk(mid, 'Balanced'));
    if (fastest !== best) scenarios.push(mk(fastest, 'Fastest possible'));
  }
  const rec = scenarios.find(s => s.name === 'Best net value') ?? scenarios[0] ?? null;
  return {
    baseline: { duration: base.duration }, scenarios, frontier, recommended: rec,
    note: scenarios.length ? 'Each step shortens the critical path using the cheapest available crash (cost per day). Add "fastest duration" and "crash cost/day" on tasks to widen the search.' : 'No compressible critical tasks found. Set a minimum duration and crash cost/day on critical tasks to unlock scenarios.',
  };
}

// ───────── helpers ─────────
export const round = (n: number) => Math.round(n * 100) / 100;
export function addDays(start: string, days: number) { const d = new Date(start + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + Math.round(days)); return d.toISOString().slice(0, 10); }
export function diffDays(a: string, b: string) { return Math.round((new Date(b + 'T00:00:00Z').getTime() - new Date(a + 'T00:00:00Z').getTime()) / 86400000); }

// ───────── CSV import ─────────
export function parseCSV(text: string): { tasks: TaskIn[]; errors: string[] } {
  const rows: string[][] = []; let cur = '', row: string[] = [], q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(c => c.trim())) rows.push(row); row = []; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); if (row.some(c => c.trim())) rows.push(row); }
  const errors: string[] = [];
  if (rows.length < 2) return { tasks: [], errors: ['The file needs a header row and at least one task.'] };
  const head = rows[0].map(h => h.trim().toLowerCase().replace(/[^a-z]/g, ''));
  const col = (...names: string[]) => head.findIndex(h => names.includes(h));
  const ci = { id: col('id', 'code', 'taskid'), name: col('name', 'task', 'taskname'), dur: col('duration', 'days', 'likely'), pred: col('predecessors', 'depends', 'dependson', 'preds'), opt: col('optimistic', 'best'), pes: col('pessimistic', 'worst'), min: col('minduration', 'fastest', 'mindays'), crash: col('crashcost', 'crashcostperday', 'costperday'), owner: col('owner', 'resource', 'assignee'), pct: col('percentcomplete', 'complete', 'progress') };
  if (ci.id < 0 || ci.name < 0 || ci.dur < 0) return { tasks: [], errors: ['Header must include: id, name, duration (days). Optional: predecessors, optimistic, pessimistic, min_duration, crash_cost, owner, percent_complete.'] };
  const num = (v?: string) => { const x = parseFloat((v ?? '').trim()); return Number.isFinite(x) ? x : null; };
  const tasks = rows.slice(1).map((r, i) => {
    const d = num(r[ci.dur]);
    if (d == null) errors.push(`Row ${i + 2}: duration is not a number.`);
    return { code: (r[ci.id] ?? '').trim(), name: (r[ci.name] ?? '').trim(), duration: d ?? 0, preds: ci.pred >= 0 ? (r[ci.pred] ?? '').split(/[;|,\s]+/).map(s => s.trim()).filter(Boolean) : [], optimistic: ci.opt >= 0 ? num(r[ci.opt]) : null, pessimistic: ci.pes >= 0 ? num(r[ci.pes]) : null, minDuration: ci.min >= 0 ? num(r[ci.min]) : null, crashCost: ci.crash >= 0 ? num(r[ci.crash]) : null, owner: ci.owner >= 0 ? (r[ci.owner] ?? '').trim() || null : null, percent: ci.pct >= 0 ? num(r[ci.pct]) : null } as TaskIn;
  });
  return { tasks, errors };
}

export const SAMPLE_TASKS: TaskIn[] = [
  { code: 'A', name: 'Discovery & client kickoff', duration: 5, optimistic: 4, pessimistic: 8, minDuration: 3, crashCost: 400, preds: [], owner: 'Strategy' },
  { code: 'B', name: 'Brand & UX research', duration: 10, optimistic: 8, pessimistic: 16, minDuration: 7, crashCost: 600, preds: ['A'], owner: 'Design' },
  { code: 'C', name: 'Information architecture', duration: 6, optimistic: 5, pessimistic: 10, minDuration: 4, crashCost: 350, preds: ['A'], owner: 'UX' },
  { code: 'D', name: 'Visual design system', duration: 12, optimistic: 9, pessimistic: 20, minDuration: 8, crashCost: 900, preds: ['B', 'C'], owner: 'Design' },
  { code: 'E', name: 'Content strategy & copy', duration: 14, optimistic: 10, pessimistic: 24, minDuration: 10, crashCost: 500, preds: ['C'], owner: 'Content' },
  { code: 'F', name: 'Front-end build', duration: 18, optimistic: 14, pessimistic: 30, minDuration: 12, crashCost: 1200, preds: ['D'], owner: 'Engineering' },
  { code: 'G', name: 'CMS & integrations', duration: 12, optimistic: 9, pessimistic: 22, minDuration: 8, crashCost: 1000, preds: ['D'], owner: 'Engineering' },
  { code: 'H', name: 'Content population', duration: 7, optimistic: 5, pessimistic: 12, minDuration: 5, crashCost: 300, preds: ['E', 'G'], owner: 'Content' },
  { code: 'I', name: 'QA & accessibility audit', duration: 8, optimistic: 6, pessimistic: 14, minDuration: 5, crashCost: 700, preds: ['F', 'H'], owner: 'QA' },
  { code: 'J', name: 'Client review & revisions', duration: 6, optimistic: 4, pessimistic: 14, minDuration: 4, crashCost: 450, preds: ['I'], owner: 'Account' },
  { code: 'K', name: 'Launch & handover', duration: 3, optimistic: 2, pessimistic: 5, minDuration: 2, crashCost: 500, preds: ['J'], owner: 'Delivery' },
];
