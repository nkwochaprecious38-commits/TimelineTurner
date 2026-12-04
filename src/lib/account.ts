import type { SupabaseClient } from '@supabase/supabase-js';
import { PLANS, type PlanId } from './plans';

export async function getAccount(sb: SupabaseClient, userId: string) {
  const [{ data: sub }, { data: usage }] = await Promise.all([
    sb.from('tlt_subscriptions').select('plan,status,current_period_end,created_at').eq('user_id', userId).eq('status', 'active').order('created_at', { ascending: false }).limit(1).maybeSingle(),
    sb.from('tlt_usage_events').select('credits,created_at').eq('user_id', userId).gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
  ]);
  const planId = ((sub?.plan as PlanId) ?? 'free') as PlanId;
  const used = (usage ?? []).reduce((s, u) => s + (u.credits ?? 0), 0);
  const plan = PLANS[planId];
  return { plan, planId, sub, used, remaining: Math.max(0, plan.credits - used) };
}
