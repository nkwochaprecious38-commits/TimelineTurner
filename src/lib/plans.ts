export type PlanId = 'free' | 'starter' | 'pro' | 'agency';
export type Plan = { id: PlanId; name: string; price: number; tagline: string; projects: number; credits: number; tasksPerProject: number; ai: boolean; features: string[]; checkout?: string };

export const PLANS: Record<PlanId, Plan> = {
  free: { id: 'free', name: 'Trial', price: 0, tagline: 'Try the engine on one project.', projects: 1, credits: 5, tasksPerProject: 25, ai: false, features: ['1 active project', '5 analysis credits / month', 'CPM, schedule quality & forecast', 'CSV import'] },
  starter: { id: 'starter', name: 'Starter', price: 47, tagline: 'For freelancers and small studios.', projects: 5, credits: 40, tasksPerProject: 100, ai: true, checkout: process.env.NEXT_PUBLIC_SELAR_STARTER_URL, features: ['5 active projects', '40 analysis credits / month', 'AI plain-English briefings', 'Schedule quality checks', 'Monte Carlo forecasting (3,000 runs)', 'Email support'] },
  pro: { id: 'pro', name: 'Pro', price: 57, tagline: 'For growing agencies running parallel clients.', projects: 20, credits: 120, tasksPerProject: 250, ai: true, checkout: process.env.NEXT_PUBLIC_SELAR_PRO_URL, features: ['20 active projects', '120 analysis credits / month', 'Everything in Starter', 'Tune: cost-optimal compression scenarios', 'Priority support', 'Unlimited team viewers'] },
  agency: { id: 'agency', name: 'Agency', price: 97, tagline: 'For agencies that plan the whole portfolio.', projects: 100, credits: 400, tasksPerProject: 500, ai: true, checkout: process.env.NEXT_PUBLIC_SELAR_AGENCY_URL, features: ['100 active projects', '400 analysis credits / month', 'Everything in Pro', '500 tasks per project', 'Dedicated onboarding call', 'Custom-fit rollout help'] },
};
export const PAID: PlanId[] = ['starter', 'pro', 'agency'];
export const CREDIT_COST = { analyze: 1, forecast: 1, tune: 2, ai: 1 } as const;
