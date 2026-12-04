import { redirect } from 'next/navigation';
import AppNav from '@/components/AppNav';
import { supabaseServer } from '@/lib/supabase/server';
import { getAccount } from '@/lib/account';
export const metadata = { title: { default: 'Workspace', template: '%s | TimelineTuner' } };
export const dynamic = 'force-dynamic';
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  // First visit: create the profile row + welcome notification (no database trigger is used).
  const { data: prof } = await sb.from('tlt_profiles').select('id').eq('id', user.id).maybeSingle();
  if (!prof) {
    const { error } = await sb.from('tlt_profiles').insert({ id: user.id, email: user.email, full_name: user.user_metadata?.full_name ?? '' });
    if (!error) await sb.from('tlt_notifications').insert({ user_id: user.id, title: 'Welcome to TimelineTuner', body: 'Create your first project or load the sample project to see an analysis end to end.' });
  }
  const [acct, { count }] = await Promise.all([getAccount(sb, user.id), sb.from('tlt_notifications').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('read', false)]);
  return (
    <div className="min-h-screen bg-paper lg:flex">
      <AppNav unread={count ?? 0} email={user.email ?? ''} plan={acct.plan.name} used={acct.used} limit={acct.plan.credits} />
      <div className="min-w-0 flex-1 px-4 py-8 md:px-10">{children}</div>
    </div>
  );
}
