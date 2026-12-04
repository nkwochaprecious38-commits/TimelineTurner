// Original product illustration: a scenario list + time/cost scatter, drawn in SVG.
export default function ProductMock({ className = '' }: { className?: string }) {
  const dots = [[150, 60, '#6878ff'], [95, 110, '#6878ff'], [210, 95, '#f5a524'], [240, 130, '#111'], [180, 150, '#2ecc8f'], [120, 170, '#2ecc8f'], [270, 175, '#6878ff'], [60, 190, '#f5a524'], [225, 205, '#2ecc8f'], [150, 215, '#6878ff'], [305, 120, '#2ecc8f'], [330, 215, '#6878ff'], [85, 240, '#f5a524']];
  return (
    <div className={`relative ${className}`}>
      <div className="rounded-2xl border border-[#cfd6ea] bg-white p-3 shadow-card">
        <div className="mb-2 flex items-center gap-1.5 px-1"><i className="h-2 w-2 rounded-full bg-[#ff6b6b]" /><i className="h-2 w-2 rounded-full bg-[#ffd166]" /><i className="h-2 w-2 rounded-full bg-[#2ecc8f]" /><span className="ml-3 text-[10px] font-semibold text-ink-mute">Website build · Scenarios (3)</span></div>
        <div className="grid grid-cols-[38%_62%] gap-3">
          <div className="space-y-2">
            {[['Best net value', '42 days', '+$20,300', '#2ecc8f'], ['Balanced', '52 days', '+$6,000', '#6878ff'], ['Original schedule', '63 days', '$0', '#111']].map(([n, d, c, col]) => (
              <div key={n} className="rounded-lg border border-[#e1e6f2] bg-[#f8f9fd] p-2.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-ink-2"><i className="h-2 w-2 rounded-full" style={{ background: col }} />{n}</div>
                <div className="mt-1 flex justify-between text-[9px] text-ink-mute"><span className="font-semibold text-brand">{d}</span><span>{c}</span></div>
                <div className="mt-1.5 h-1 rounded bg-[#e1e6f2]"><div className="h-1 rounded bg-brand" style={{ width: n === 'Original schedule' ? '100%' : n === 'Balanced' ? '82%' : '66%' }} /></div>
              </div>
            ))}
          </div>
          <svg viewBox="0 0 380 280" className="w-full rounded-lg border border-[#e1e6f2] bg-white">
            {[40, 90, 140, 190, 240].map(y => <line key={y} x1="30" x2="370" y1={y} y2={y} stroke="#eef1f8" />)}
            {[70, 130, 190, 250, 310].map(x => <line key={x} y1="20" y2="250" x1={x} x2={x} stroke="#eef1f8" />)}
            <text x="6" y="14" fontSize="8" fill="#6b7a8d">Total cost</text><text x="300" y="274" fontSize="8" fill="#6b7a8d">Calendar days</text>
            {dots.map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={i === 3 ? 5 : 6} fill={c as string} opacity=".9" />)}
          </svg>
        </div>
      </div>
      <div className="absolute -bottom-4 -right-3 hidden w-44 rounded-lg border border-[#d4dbee] bg-white p-3 shadow-card sm:block animate-floaty">
        <div className="text-[10px] font-bold text-ink-2">Scenario · Best net value</div>
        <div className="mt-1 flex justify-between text-[9px] text-ink-mute"><span>Total completion</span><b className="text-ink-2">Day 42</b></div>
        <div className="mt-2 rounded bg-brand py-1 text-center text-[9px] font-bold text-white">Analyze scenario</div>
      </div>
    </div>
  );
}
