'use client';
import { useRef, useState, useEffect, type ReactNode } from 'react';
export default function Carousel({ children, cardClass = 'w-[86%] md:w-[48%]', pill = true }: { children: ReactNode[]; cardClass?: string; pill?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const on = () => { const k = Array.from(el.children) as HTMLElement[]; const c = el.scrollLeft + el.clientWidth / 3; let best = 0, d = 1e9; k.forEach((n, i) => { const x = Math.abs(n.offsetLeft - c + n.clientWidth / 2 - el.clientWidth / 6); if (x < d) { d = x; best = i; } }); setIdx(best); };
    el.addEventListener('scroll', on, { passive: true }); return () => el.removeEventListener('scroll', on);
  }, []);
  const go = (i: number) => { const n = ref.current?.children[i] as HTMLElement | undefined; if (n && ref.current) ref.current.scrollTo({ left: n.offsetLeft - parseFloat(getComputedStyle(ref.current).paddingLeft), behavior: 'smooth' }); };
  return (
    <div>
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-pl-5 px-5 pb-6 md:scroll-pl-[max(2rem,calc((100vw-1240px)/2))] md:px-[max(2rem,calc((100vw-1240px)/2))]">
        {children.map((c, i) => <div key={i} className={`${cardClass} shrink-0 snap-start transition-opacity ${i === idx ? 'opacity-100' : 'opacity-60'}`}>{c}</div>)}
      </div>
      <div className="mt-2 flex justify-center gap-2 md:justify-start md:px-[max(2rem,calc((100vw-1240px)/2))]">
        {children.map((_, i) => <button key={i} aria-label={`Slide ${i + 1}`} onClick={() => go(i)} className={`h-2 rounded-full transition-all ${i === idx ? (pill ? 'w-12 bg-brand' : 'w-2 bg-brand') : 'w-2 bg-brand/30'}`} />)}
      </div>
    </div>
  );
}
