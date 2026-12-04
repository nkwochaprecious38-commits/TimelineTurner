'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import Logo from './ui/Logo';
import { NAV } from '@/lib/content';

function Drop({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="group relative">
      <button className="flex items-center gap-1 px-3 py-2 text-[15px] text-ink-2 hover:text-brand" aria-haspopup="true">{label}<ChevronDown size={14} className="transition group-hover:rotate-180" /></button>
      <div className={`invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-4 opacity-0 transition duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 ${wide ? 'w-[760px]' : 'w-[280px]'}`}>
        <div className="rounded-xl border border-[#e3e8f4] bg-white p-6 shadow-card">{children}</div>
      </div>
    </div>
  );
}
const Col = ({ title, links }: { title: string; links: { href: string; label: string }[] }) => (
  <div><div className="eyebrow mb-3">{title}</div><ul className="space-y-2">{links.map(l => <li key={l.href}><Link href={l.href} className="text-[15px] text-ink-2 hover:text-brand">{l.label}</Link></li>)}</ul></div>
);

export default function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const flat = [
    { k: 'Products', items: NAV.products.map(p => ({ href: `/products/${p.slug}`, label: p.name + (p.tag ? ` (${p.tag})` : '') })) },
    { k: 'Solutions', items: [...NAV.solutions.features, ...NAV.solutions.stakeholders, ...NAV.solutions.types] },
    { k: 'Company', items: NAV.company },
  ];
  return (
    <header className="absolute inset-x-0 top-0 z-50 px-3 pt-4 md:px-8">
      <div className="mx-auto flex max-w-page items-center justify-between rounded-2xl border border-white/60 bg-white/85 px-4 py-2 shadow-soft backdrop-blur-md md:px-6">
        <Logo className="h-12 w-auto md:h-[58px]" />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          <Drop label="Products" wide>
            <div className="grid grid-cols-[1fr_220px] gap-8">
              <div className="grid grid-cols-2 gap-5">
                {NAV.products.map(p => (
                  <Link key={p.slug} href={`/products/${p.slug}`} className="group/i block rounded-lg p-3 hover:bg-brand-soft">
                    <div className="eyebrow">Meet {p.name}</div>
                    <div className="mt-1 text-[15px] leading-6 text-ink-2">{p.blurb}</div>
                    {p.tag && <span className="mt-2 inline-block rounded bg-brand/10 px-2 py-0.5 text-[11px] font-bold text-brand">{p.tag}</span>}
                    <div className="mt-2 text-sm font-bold text-brand">Learn more →</div>
                  </Link>
                ))}
              </div>
              <div className="rounded-lg bg-ink-2 p-5 text-white"><div className="eyebrow !text-brand-mid">Playbook</div><div className="mt-2 text-lg font-bold leading-6">The Timeline Tuning Playbook</div><Link href="/resources" className="mt-4 inline-block text-sm font-bold text-brand-mid">Read here →</Link></div>
            </div>
          </Drop>
          <Drop label="Solutions" wide>
            <div className="grid grid-cols-3 gap-8"><Col title="TimelineTuner features" links={NAV.solutions.features} /><Col title="By stakeholder" links={NAV.solutions.stakeholders} /><Col title="By project type" links={NAV.solutions.types} /></div>
          </Drop>
          <Link href="/case-studies" className="px-3 py-2 text-[15px] text-ink-2 hover:text-brand">Case Studies</Link>
          <Link href="/pricing" className="px-3 py-2 text-[15px] text-ink-2 hover:text-brand">Pricing</Link>
          <Link href="/resources" className="px-3 py-2 text-[15px] text-ink-2 hover:text-brand">Resources</Link>
          <Drop label="Company"><Col title="Company" links={NAV.company} /></Drop>
          {signedIn ? <Link href="/app" className="px-3 py-2 text-[15px] text-ink-2 hover:text-brand">Dashboard</Link>
            : <Drop label="Login"><Col title="Account" links={[{ href: '/login', label: 'Log in' }, { href: '/signup', label: 'Create account' }]} /></Drop>}
          <Link href="/demo" className="btn btn-solid btn-sm ml-2 !px-5 !py-3 shadow-soft">Book a Demo</Link>
        </nav>
        <button className="p-2 lg:hidden" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="mx-auto mt-2 max-h-[80vh] max-w-page overflow-y-auto rounded-2xl border border-[#e3e8f4] bg-white p-5 shadow-card lg:hidden">
          {flat.map(g => (
            <div key={g.k} className="border-b border-[#e8ecf5]">
              <button className="flex w-full items-center justify-between py-4 text-left text-lg font-semibold text-ink-2" onClick={() => setSub(sub === g.k ? null : g.k)}>{g.k}<ChevronDown size={18} className={sub === g.k ? 'rotate-180' : ''} /></button>
              {sub === g.k && <ul className="pb-3 pl-2">{g.items.map(i => <li key={i.href}><Link onClick={() => setOpen(false)} href={i.href} className="block py-2 text-ink">{i.label}</Link></li>)}</ul>}
            </div>
          ))}
          {[['/case-studies', 'Case Studies'], ['/pricing', 'Pricing'], ['/resources', 'Resources'], signedIn ? ['/app', 'Dashboard'] : ['/login', 'Login']].map(([h, l]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="block border-b border-[#e8ecf5] py-4 text-lg font-semibold text-ink-2">{l}</Link>)}
          <Link href="/demo" onClick={() => setOpen(false)} className="btn btn-primary mt-5 w-full">Book a Demo</Link>
        </div>
      )}
    </header>
  );
}
