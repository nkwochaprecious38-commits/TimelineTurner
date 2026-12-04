'use client';
import { useState, type ReactNode } from 'react';
import { Plus, Minus } from 'lucide-react';
export type AccItem = { title: string; content: ReactNode };
export default function Accordion({ items, openFirst = true, accent = true, size = 'lg' }: { items: AccItem[]; openFirst?: boolean; accent?: boolean; size?: 'lg' | 'md' }) {
  const [open, setOpen] = useState<number | null>(openFirst ? 0 : null);
  return (
    <div>
      {items.map((it, i) => {
        const o = open === i;
        return (
          <div key={it.title} className={`border-t ${o && accent ? 'border-t-4 border-brand' : 'border-[#d9deea]'} ${i === items.length - 1 ? 'border-b border-b-[#d9deea]' : ''}`}>
            <button className="flex w-full items-center justify-between gap-4 py-5 text-left" aria-expanded={o} onClick={() => setOpen(o ? null : i)}>
              <span className={`${size === 'lg' ? 'text-[22px]' : 'text-[17px] font-semibold'} ${o ? 'font-bold' : ''} text-ink-2`}>{it.title}</span>
              {o ? <Minus size={20} /> : <Plus size={20} />}
            </button>
            <div className={`grid transition-all duration-300 ${o ? 'grid-rows-[1fr] pb-6' : 'grid-rows-[0fr]'}`}><div className="overflow-hidden text-[16px] leading-7 text-ink">{it.content}</div></div>
          </div>
        );
      })}
    </div>
  );
}
