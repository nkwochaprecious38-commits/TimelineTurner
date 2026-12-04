import type { TaskCPM } from '@/lib/engine';
export default function Gantt({ tasks, total, start }: { tasks: TaskCPM[]; total: number; start: string }) {
  const rowH = 30, left = 190, W = 900, H = tasks.length * rowH + 40, sc = (W - left - 20) / Math.max(1, total);
  const ticks = Array.from({ length: Math.min(12, Math.ceil(total / 5)) + 1 }, (_, i) => Math.round((i * total) / Math.min(12, Math.ceil(total / 5)) || 0));
  return (
    <div className="overflow-x-auto"><svg viewBox={`0 0 ${W} ${H}`} className="min-w-[720px] w-full" role="img" aria-label="Gantt chart">
      {ticks.map(t => <g key={t}><line x1={left + t * sc} x2={left + t * sc} y1={24} y2={H} stroke="#e8ecf5" /><text x={left + t * sc} y={14} fontSize="10" textAnchor="middle" fill="#6b7a8d">{t}d</text></g>)}
      {[...tasks].sort((a, b) => a.es - b.es).map((t, i) => { const y = 30 + i * rowH; return (
        <g key={t.code}>
          <text x="6" y={y + 14} fontSize="11" fill="#112237" fontWeight={t.critical ? 700 : 400}>{t.code} · {t.name.length > 22 ? t.name.slice(0, 21) + '…' : t.name}</text>
          <rect x={left + t.es * sc} y={y + 3} width={Math.max(3, t.duration * sc)} height="16" rx="4" fill={t.critical ? '#e5484d' : '#6878ff'} opacity={t.critical ? 0.95 : 0.85} />
          {t.float > 0 && <rect x={left + t.ef * sc} y={y + 9} width={t.float * sc} height="4" rx="2" fill="#c8d0e6" />}
          {t.percent ? <rect x={left + t.es * sc} y={y + 3} width={Math.max(0, (t.duration * sc * (t.percent ?? 0)) / 100)} height="16" rx="4" fill="#fff" opacity=".35" /> : null}
        </g>); })}
    </svg>
    <div className="mt-2 flex flex-wrap gap-5 text-xs text-ink-3"><span><i className="mr-1.5 inline-block h-2.5 w-4 rounded bg-[#e5484d]" />Critical</span><span><i className="mr-1.5 inline-block h-2.5 w-4 rounded bg-brand" />Non-critical</span><span><i className="mr-1.5 inline-block h-1 w-4 rounded bg-[#c8d0e6]" />Float</span><span>Day 0 = {start}</span></div></div>
  );
}
