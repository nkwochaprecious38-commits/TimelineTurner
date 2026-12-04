import { supabaseServer } from '@/lib/supabase/server';
import ActionForm from '@/components/ActionForm';
import PasswordForm from '@/components/PasswordForm';
import { updateProfile } from '../actions';
export const metadata = { title: 'Settings' };
export default async function Settings() {
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from('tlt_profiles').select('*').eq('id', user!.id).maybeSingle();
  return (
    <div className="mx-auto max-w-2xl"><h1 className="text-3xl">Settings</h1>
      <div className="card mt-8 p-8"><h2 className="text-lg">Profile</h2>
        <ActionForm action={updateProfile} submit="Save profile" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><label className="label">Email</label><input className="input bg-paper" value={user!.email ?? ''} readOnly /></div>
            <div><label className="label" htmlFor="full_name">Full name</label><input id="full_name" name="full_name" defaultValue={p?.full_name ?? ''} className="input" /></div>
            <div><label className="label" htmlFor="company">Company</label><input id="company" name="company" defaultValue={p?.company ?? ''} className="input" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="job_role">Your role</label><input id="job_role" name="job_role" defaultValue={p?.job_role ?? ''} className="input" /></div></div>
        </ActionForm></div>
      <div className="card mt-6 p-8"><h2 className="text-lg">Change password</h2><PasswordForm /></div>
      <div className="card mt-6 p-8"><h2 className="text-lg">Delete account</h2><p className="mt-2 text-sm text-ink-3">To delete your account and all data, email us from your registered address via the Contact page. Self-serve deletion requires a privileged server key and is not enabled.</p></div>
    </div>
  );
}
