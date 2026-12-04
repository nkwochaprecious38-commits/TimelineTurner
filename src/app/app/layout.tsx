import { redirect } from 'next/navigation';
import AppNav from '@/components/AppNav';
import { supabaseServer } from '@/lib/supabase/server';
import { getAccount } from '@/lib/account';
export const metadata = { title: { default: 'Workspace', template: '%s | TimelineTuner' } };
export const dynamic = 'force-dynamic';
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  const [acct, { count }] = await Promise.all([getAccount(sb, user.id), sb.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('read', false)]);
  return (
    <div className="min-h-screen bg-paper lg:flex">
      <AppNav unread={count ?? 0} email={user.email ?? ''} plan={acct.plan.name} used={acct.used} limit={acct.plan.credits} />
      <div className="min-w-0 flex-1 px-4 py-8 md:px-10">{children}</div>
    </div>
  );
}
