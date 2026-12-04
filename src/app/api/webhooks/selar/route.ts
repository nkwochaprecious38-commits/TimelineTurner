import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

/**
 * Trusted payment confirmation. Point your payment provider's webhook here and send the header
 * `x-webhook-secret: $SELAR_WEBHOOK_SECRET`. Body (JSON): { email, plan: 'starter'|'pro'|'agency', reference }
 * A browser redirect after checkout is NEVER treated as proof of payment.
 * NOTE: map the provider's real payload to this shape (or place a small adapter in front) before relying on it.
 */
export async function POST(req: Request) {
  const secret = process.env.SELAR_WEBHOOK_SECRET;
  if (!secret || req.headers.get('x-webhook-secret') !== secret) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const b = await req.json().catch(() => null) as { email?: string; plan?: string; reference?: string } | null;
  if (!b?.email || !b.reference || !['starter', 'pro', 'agency'].includes(b.plan ?? '')) return NextResponse.json({ error: 'bad payload' }, { status: 400 });
  const admin = supabaseAdmin();
  const { data: prof } = await admin.from('tlt_profiles').select('id').eq('email', b.email.toLowerCase()).maybeSingle();
  if (!prof) return NextResponse.json({ error: 'no user with that email' }, { status: 404 });
  const end = new Date(); end.setMonth(end.getMonth() + 1);
  await admin.from('tlt_subscriptions').update({ status: 'expired' }).eq('user_id', prof.id).eq('status', 'active');
  const { error } = await admin.from('tlt_subscriptions').insert({ user_id: prof.id, plan: b.plan, status: 'active', selar_reference: b.reference, current_period_end: end.toISOString() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await admin.from('tlt_payment_claims').update({ status: 'verified' }).eq('user_id', prof.id).eq('reference', b.reference);
  await admin.from('tlt_notifications').insert({ user_id: prof.id, title: 'Plan activated', body: `Your ${b.plan} plan is now active.` });
  return NextResponse.json({ ok: true });
}
