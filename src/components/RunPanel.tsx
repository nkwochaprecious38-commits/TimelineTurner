'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Play } from 'lucide-react';

const COSTS = { analyze: 1, forecast: 1, tune: 2 } as const;
export default function RunPanel({ projectId, remaining, aiAllowed, tuneAllowed, hasTasks }: { projectId: string; remaining: number; aiAllowed: boolean; tuneAllowed: boolean; hasTasks: boolean }) {
  const router = useRouter(); const [busy, setBusy] = useState<string | null>(null); const [err, setErr] = useState(''); const [ai, setAi] = useState(false); const [note, setNote] = useState('');
  async function run(kind: 'analyze' | 'forecast' | 'tune') {
    setErr(''); setNote(''); setBusy(kind);
    try {
      const r = await fetch(`/api/projects/${projectId}/analyze`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, ai }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error || 'Analysis failed.'); return; }
      if (j.aiError) setNote(`Analysis saved. AI briefing skipped: ${j.aiError} (not charged).`);
      router.push(`/app/projects/${projectId}?tab=${kind}`); router.refresh();
    } catch { setErr('Network error — please try again.'); } finally { setBusy(null); }
  }
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center gap-3">
        {(['analyze', 'forecast', 'tune'] as const).map(k => (
          <button key={k} onClick={() => run(k)} disabled={!!busy || !hasTasks || (k === 'tune' && !tuneAllowed)} className="btn btn-solid btn-sm capitalize" title={k === 'tune' && !tuneAllowed ? 'Tune is part of paid plans' : ''}>
            <Play size={14} />{busy === k ? 'Running…' : `Run ${k}`}<span className="rounded bg-white/20 px-1.5 text-[11px]">{COSTS[k] + (ai ? 1 : 0)} cr</span>
          </button>))}
        <label className={`ml-auto flex items-center gap-2 text-sm font-semibold ${aiAllowed ? 'text-ink-2' : 'text-ink-mute'}`}><input type="checkbox" checked={ai} disabled={!aiAllowed} onChange={e => setAi(e.target.checked)} className="h-4 w-4 accent-[#6878ff]" /><Sparkles size={15} className="text-brand" />AI briefing (+1 credit){!aiAllowed && ' · paid plans'}</label>
      </div>
      <p className="mt-3 text-xs text-ink-mute">{remaining} credits left this month. {!hasTasks && 'Add tasks first.'}</p>
      {err && <p role="alert" className="mt-3 rounded-md bg-red-50 px-4 py-2.5 text-sm text-red-700">{err}</p>}
      {note && <p role="status" className="mt-3 rounded-md bg-amber-50 px-4 py-2.5 text-sm text-amber-800">{note}</p>}
    </div>
  );
}
