import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { supabaseServer } from '@/lib/supabase/server';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let signedIn = false;
  try { const sb = await supabaseServer(); const { data } = await sb.auth.getUser(); signedIn = !!data.user; } catch { /* public pages never fail on auth */ }
  return (<><SiteHeader signedIn={signedIn} /><main>{children}</main><SiteFooter /></>);
}
