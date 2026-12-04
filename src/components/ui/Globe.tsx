'use client';
import { useEffect, useRef } from 'react';
const LABELS = ['Website build', 'Campaign launch', 'Rebrand', 'App release', 'Migration', 'Event', 'Onboarding', 'Retainer', 'Content sprint', 'Launch day'];
export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    const pts: [number, number][] = [];
    for (let la = -80; la <= 80; la += 4) { const n = Math.max(6, Math.round(96 * Math.cos((la * Math.PI) / 180))); for (let i = 0; i < n; i++) pts.push([(la * Math.PI) / 180, (i / n) * Math.PI * 2]); }
    const marks = LABELS.map((t, i) => ({ t, la: ((i * 37) % 100 - 40) * Math.PI / 180 * 0.9, lo: (i * 0.65) % (Math.PI * 2) }));
    let rot = 0, raf = 0, w = 0, h = 0;
    const size = () => { const r = cv.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const proj = (la: number, lo: number, R: number): [number, number, number] => { const x = Math.cos(la) * Math.sin(lo + rot), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo + rot); return [w / 2 + x * R, h / 2 - y * R, z]; };
    const draw = () => {
      ctx.clearRect(0, 0, w, h); const R = Math.min(w, h) * 0.46;
      for (const [la, lo] of pts) { const [x, y, z] = proj(la, lo, R); if (z < 0) continue; ctx.fillStyle = `rgba(165,185,240,${0.22 + z * 0.65})`; ctx.fillRect(x, y, 2.4, 2.4); }
      ctx.font = '600 10px Helvetica, Arial'; 
      for (const m of marks) { const [x, y, z] = proj(m.la, m.lo, R); if (z < 0.25) continue; const tw = ctx.measureText(m.t).width + 14; ctx.fillStyle = `rgba(80,100,200,${0.35 + z * 0.5})`; ctx.beginPath(); ctx.roundRect(x, y - 16, tw, 18, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(m.t, x + 7, y - 3); }
      if (!reduce) { rot += 0.0022; raf = requestAnimationFrame(draw); }
    };
    draw(); return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, []);
  return <canvas ref={ref} aria-hidden className="h-full w-full" />;
}
