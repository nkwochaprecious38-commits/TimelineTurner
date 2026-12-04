'use client';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
export function Histogram({ data, baseline, deadline }: { data: { from: number; to: number; count: number }[]; baseline: number; deadline?: number | null }) {
  const d = data.map(b => ({ label: `${Math.round(b.from)}–${Math.round(b.to)}`, mid: (b.from + b.to) / 2, count: b.count }));
  return (
    <div className="h-72 w-full"><ResponsiveContainer><BarChart data={d} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf5" /><XAxis dataKey="label" tick={{ fontSize: 11 }} interval={1} /><YAxis tick={{ fontSize: 11 }} width={36} /><Tooltip formatter={(v) => [`${v} runs`, 'Frequency']} labelFormatter={(l) => `${l} days`} />
      <Bar dataKey="count" fill="#6878ff" radius={[4, 4, 0, 0]} />
    </BarChart></ResponsiveContainer>
    <p className="mt-1 text-xs text-ink-mute">Baseline (no uncertainty): {baseline} days{deadline != null ? ` · Deadline: ${deadline} days` : ''}</p></div>
  );
}
export function Frontier({ data }: { data: { duration: number; extraCost: number }[] }) {
  const d = [...data].sort((a, b) => a.duration - b.duration);
  return (
    <div className="h-72 w-full"><ResponsiveContainer><LineChart data={d} margin={{ top: 10, right: 16, left: 4, bottom: 16 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf5" /><XAxis dataKey="duration" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} label={{ value: 'Project duration (days)', position: 'insideBottom', offset: -8, fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} width={56} tickFormatter={(v) => '$' + Number(v).toLocaleString()} />
      <Tooltip formatter={(v) => ['$' + Number(v).toLocaleString(), 'Extra cost']} labelFormatter={(l) => `${l} days`} />
      <Line type="stepAfter" dataKey="extraCost" stroke="#4256ff" strokeWidth={2.5} dot={{ r: 3, fill: '#6878ff' }} />
    </LineChart></ResponsiveContainer></div>
  );
}
