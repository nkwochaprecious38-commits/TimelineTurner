'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FolderKanban, Bell, CreditCard, Settings, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import Logo from './ui/Logo';

const ITEMS = [['/app', 'Dashboard', LayoutDashboard], ['/app/projects', 'Projects', FolderKanban], ['/app/notifications', 'Notifications', Bell], ['/app/billing', 'Billing', CreditCard], ['/app/settings', 'Settings', Settings]] as const;
export default function AppNav({ unread, email, plan, used, limit }: { unread: number; email: string; plan: string; used: number; limit: number }) {
  const path = usePathname(); const [open, setOpen] = useState(false);
  const pct = Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  const body = (
    <>
      <nav className="mt-6 space-y-1">{ITEMS.map(([h, l, I]) => { const on = h === '/app' ? path === '/app' : path.startsWith(h); return (
        <Link key={h} href={h} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold ${on ? 'bg-brand text-white' : 'text-white/80 hover:bg-white/10'}`}><I size={18} />{l}{l === 'Notifications' && unread > 0 && <span className="ml-auto rounded-full bg-white px-2 text-xs font-bold text-brand">{unread}</span>}</Link>); })}</nav>
      <div className="mt-8 rounded-lg bg-white/10 p-4 text-sm"><div className="flex justify-between"><b>{plan}</b><span>{used}/{limit} credits</span></div><div className="mt-2 h-2 rounded bg-white/15"><div className="h-2 rounded bg-brand-mid" style={{ width: pct + '%' }} /></div><Link href="/app/billing" className="mt-3 inline-block text-xs font-bold text-brand-mid">Manage plan →</Link></div>
      <div className="mt-auto pt-8 text-xs text-white/60"><div className="mb-3 truncate">{email}</div>
        <form action="/auth/signout" method="post"><button className="flex items-center gap-2 text-sm font-semibold text-white/85 hover:text-white"><LogOut size={16} />Sign out</button></form></div>
    </>
  );
  return (
    <>
      <div className="flex items-center justify-between bg-ink-2 px-4 py-3 text-white lg:hidden"><span className="rounded bg-white px-2 py-1"><Logo className="h-9 w-auto" /></span><button aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div>
      {open && <div className="flex flex-col bg-ink-2 px-4 pb-6 text-white lg:hidden">{body}</div>}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ink-2 p-5 text-white lg:flex"><Logo chip className="h-11 w-auto" />{body}</aside>
    </>
  );
}
