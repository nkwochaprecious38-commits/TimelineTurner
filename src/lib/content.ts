export const BRAND = 'TimelineTuner';

export const NAV = {
  products: [
    { slug: 'tune', name: 'Tune', blurb: 'Compress and re-plan timelines with cost-aware scenarios.', tag: '' },
    { slug: 'analyze', name: 'Analyze', blurb: 'One view of project and portfolio health.', tag: '' },
    { slug: 'forecast', name: 'Forecast', blurb: 'Predict delivery dates with Monte Carlo simulation.', tag: '' },
    { slug: 'blueprint', name: 'Blueprint', blurb: 'Generate a baseline plan from a brief.', tag: 'Coming soon' },
  ],
  solutions: {
    features: [
      { href: '/solutions/project-performance', label: 'Project Performance' },
      { href: '/solutions/portfolio-performance', label: 'Portfolio Performance' },
      { href: '/solutions/targeted-tuning', label: 'Targeted Tuning' },
      { href: '/solutions/ai-briefings', label: 'AI Briefings' },
      { href: '/solutions/schedule-quality', label: 'Schedule Quality' },
      { href: '/solutions/scenario-generation', label: 'Scenario Generation' },
    ],
    stakeholders: [
      { href: '/solutions/for-agency-owners', label: 'For Agency Owners' },
      { href: '/solutions/for-delivery-leads', label: 'For Delivery Leads' },
      { href: '/solutions/for-consultants', label: 'For Consultants' },
    ],
    types: [
      { href: '/solutions/creative-marketing', label: 'Creative & Marketing' },
      { href: '/solutions/digital-product', label: 'Digital Product' },
      { href: '/solutions/professional-services', label: 'Professional Services' },
      { href: '/ideal-projects', label: 'Ideal Projects' },
    ],
  },
  company: [
    { href: '/about', label: 'About TimelineTuner' },
    { href: '/resources', label: 'Journal' },
    { href: '/careers', label: 'Careers' },
    { href: '/contact', label: 'Contact' },
  ],
};

export type Product = { slug: string; name: string; eyebrow: string; title: string; lead: string; statement: string; rows: { title: string; body: string; bullets: string[] }[]; faqs: { q: string; a: string }[]; app?: string; comingSoon?: boolean };
export const PRODUCTS: Product[] = [
  { slug: 'tune', name: 'Tune', eyebrow: 'TimelineTuner Tune', title: 'Find the fastest, cheapest way to deliver', lead: 'Tune takes your task list and dependencies, then searches the time–cost trade-off for you — showing exactly which tasks to compress, by how many days, and what it costs.', statement: 'Built for agencies that need to say “yes, we can hit that date” — and prove it with numbers, not hope.', app: '/app',
    rows: [
      { title: 'Cost-aware compression', body: 'Tune walks the critical path and crashes the cheapest task first, step by step, until the schedule cannot be compressed any further. Every step is recorded so you can pick the point on the curve that suits the client.', bullets: ['Cheapest-day-first crashing along the critical path', 'Handles parallel critical paths automatically', 'Net value scenario that weighs days saved against crash cost'] },
      { title: 'Scenarios you can compare', body: 'Instead of one plan, get a short list: best net value, balanced, and fastest possible. Each lists the tasks touched, the days saved and the extra spend.', bullets: ['Time versus cost frontier chart', 'Per-task crash breakdown', 'Daily burn rate to value every day saved'] },
      { title: 'Your plan stays the source of truth', body: 'Import a CSV or build tasks in the app. Tune never overwrites your baseline — each run is saved as an analysis you can revisit and share.', bullets: ['CSV import with validation', 'Dependency and cycle checks before any run', 'Saved analysis history'] },
    ],
    faqs: [{ q: 'How does Tune choose what to compress?', a: 'It uses a classic time–cost trade-off: only critical tasks that have a fastest-possible duration and a cost per day can be compressed, and the cheapest day is taken first.' }, { q: 'Does AI change the schedule?', a: 'No. All schedule math is deterministic. AI only writes a plain-English briefing about results the engine already computed.' }, { q: 'What do I need to provide?', a: 'Task IDs, durations and predecessors are required. Fastest duration and crash cost per day are optional but unlock compression.' }] },
  { slug: 'analyze', name: 'Analyze', eyebrow: 'TimelineTuner Analyze', title: 'Catch risk before it costs you', lead: 'Analyze runs a full critical-path calculation and a schedule-quality audit on every project, so weak logic and hidden float are visible before the client sees them.', statement: 'Project and portfolio intelligence in one place — no more stitching together spreadsheets on Friday afternoon.', app: '/app',
    rows: [
      { title: 'Critical path and float', body: 'See the chain of tasks that sets your finish date, plus total float on everything else, calculated with a forward and backward pass.', bullets: ['Early/late start and finish for every task', 'Critical path highlighted in your Gantt view', 'Near-critical tasks flagged'] },
      { title: 'Schedule quality score', body: 'Five checks adapted from public schedule-assessment practice — missing logic, high float, long durations, zero-duration work and critical-path density.', bullets: ['Pass/fail against stated thresholds', 'Offending task IDs listed', 'Score you can track over time'] },
      { title: 'Portfolio view', body: 'The dashboard rolls every project up into one health overview: active projects, latest finish, deadline risk and credits used.', bullets: ['Cross-project health table', 'Deadline slippage at a glance', 'Notifications when risk crosses a threshold'] },
    ],
    faqs: [{ q: 'Which quality checks are included?', a: 'Missing logic, high float, high duration, zero-duration tasks and critical-path density. Thresholds are shown next to every result.' }, { q: 'Is this the DCMA 14-point assessment?', a: 'No — it is a smaller set inspired by common schedule-quality practice, tuned for agency delivery plans. We do not claim DCMA compliance.' }] },
  { slug: 'forecast', name: 'Forecast', eyebrow: 'TimelineTuner Forecast', title: 'Predict the date, not just plan it', lead: 'Forecast simulates your project thousands of times using best-case, likely and worst-case estimates, then tells you the date you can promise at 50%, 80% and 90% confidence.', statement: 'Replace single-point estimates with probabilities your clients can actually plan around.', app: '/app',
    rows: [
      { title: 'Monte Carlo simulation', body: 'Every task is sampled from a triangular distribution across thousands of runs. The scheduler recalculates the critical path each time, so path changes are captured.', bullets: ['3,000 runs per forecast', 'P50 / P80 / P90 finish durations', 'Probability of hitting your deadline'] },
      { title: 'Criticality index', body: 'Not every task on today’s critical path is the real risk. The criticality index shows how often each task actually drives the finish date.', bullets: ['Ranked list of delivery drivers', 'Spot hidden risks off the baseline path', 'Use it to decide where to add buffer'] },
      { title: 'Distribution you can show a client', body: 'A clean histogram of simulated finish dates makes risk conversations factual and short.', bullets: ['Finish-duration histogram', 'Baseline marker for comparison', 'Reproducible — fixed seed per run'] },
    ],
    faqs: [{ q: 'Where do optimistic and pessimistic estimates come from?', a: 'You can enter them per task. If left blank we assume 90% and 140% of the likely duration, which you should replace with real estimates.' }, { q: 'Is the simulation random every time?', a: 'It uses a fixed seed, so the same inputs produce the same forecast.' }] },
  { slug: 'blueprint', name: 'Blueprint', eyebrow: 'TimelineTuner Blueprint · Coming soon', title: 'Start from a baseline you can trust', lead: 'Blueprint will turn a project brief into a structured starting plan — tasks, durations and dependencies — which you then refine and run through Tune, Analyze and Forecast.', statement: 'Blueprint is on the roadmap and is not yet available. Join the waitlist and tell us what your baseline plans look like.', comingSoon: true,
    rows: [{ title: 'Brief to baseline', body: 'Describe scope and deliverables; Blueprint proposes a work breakdown with durations from your own historical projects.', bullets: ['Learns from your finished projects', 'Editable before anything is saved', 'Feeds directly into analysis'] }, { title: 'Templates for common agency work', body: 'Website builds, campaign launches, rebrands and retainers will ship as starting templates.', bullets: ['Reusable work breakdowns', 'Typical dependency patterns', 'Organisation-level libraries'] }],
    faqs: [{ q: 'When will Blueprint ship?', a: 'We have no committed date. Contact us to join the waitlist.' }] },
];

export type Topic = { slug: string; group: 'feature' | 'stakeholder' | 'type'; eyebrow: string; title: string; lead: string; points: { title: string; body: string }[]; cta?: string };
export const TOPICS: Topic[] = [
  { slug: 'project-performance', group: 'feature', eyebrow: 'Solutions · Features', title: 'Project performance, measured every week', lead: 'Know whether a project is healthy before the status meeting. TimelineTuner turns your task list into a live critical path, float map and finish-date forecast.', points: [{ title: 'Critical path in seconds', body: 'Forward and backward pass calculated the moment you hit run.' }, { title: 'Float where it matters', body: 'Tasks with little float are surfaced so you can protect them.' }, { title: 'Saved history', body: 'Every analysis is stored so you can compare this week to last.' }, { title: 'Deadline tracking', body: 'Set a deadline and see the probability of making it.' }] },
  { slug: 'portfolio-performance', group: 'feature', eyebrow: 'Solutions · Features', title: 'See the whole portfolio at once', lead: 'When ten clients are in flight, the question is not “how is project X?” but “where do I need to be today?” The portfolio view answers that.', points: [{ title: 'Cross-project table', body: 'Latest duration, deadline and risk per project.' }, { title: 'Resource clashes', body: 'Spot the owners carrying parallel critical work.' }, { title: 'Usage and credits', body: 'Track analyses run across the whole account.' }, { title: 'Notifications', body: 'Be told when a forecast drops below 50% on-time.' }] },
  { slug: 'targeted-tuning', group: 'feature', eyebrow: 'Solutions · Features', title: 'Targeted tuning for delayed milestones', lead: 'Late on one deliverable? Targeted tuning concentrates compression on the critical tasks feeding it, instead of rebuilding the whole plan.', points: [{ title: 'Focus on the driver', body: 'Compression only touches tasks on the critical chain.' }, { title: 'Cost-first order', body: 'The cheapest day is always taken first.' }, { title: 'Stop when it stops paying', body: 'Net-value scenario weighs days saved against spend.' }, { title: 'Explainable', body: 'Every crashed task and cost is listed.' }] },
  { slug: 'ai-briefings', group: 'feature', eyebrow: 'Solutions · Features', title: 'AI briefings that cite the numbers', lead: 'After the engine calculates, an AI model turns the results into a briefing: headline, risks, actions and a client-safe status note.', points: [{ title: 'Grounded in engine output', body: 'The model never calculates — it narrates verified numbers.' }, { title: 'Structured and validated', body: 'Responses are schema-checked before they are saved.' }, { title: 'Client-safe note', body: 'Copy a calm, factual paragraph for your update email.' }, { title: 'Usage-limited', body: 'Each briefing consumes one credit; failures are not charged.' }] },
  { slug: 'schedule-quality', group: 'feature', eyebrow: 'Solutions · Features', title: 'Schedule quality you can defend', lead: 'A plan with missing links or enormous tasks cannot be trusted. Schedule quality checks tell you exactly what to fix.', points: [{ title: 'Five checks', body: 'Logic, float, duration, zero-duration and critical density.' }, { title: 'Offenders listed', body: 'Click through to the exact tasks to repair.' }, { title: 'Score over time', body: 'Watch quality improve as the plan matures.' }, { title: 'Plain thresholds', body: 'No black box — every rule is visible.' }] },
  { slug: 'scenario-generation', group: 'feature', eyebrow: 'Solutions · Features', title: 'Generate scenarios, not guesses', lead: 'A single plan is one opinion. Scenario generation produces a set of feasible options with their time and cost impact attached.', points: [{ title: 'Time–cost frontier', body: 'Plot every compression step on one chart.' }, { title: 'Three picks', body: 'Best net value, balanced, fastest.' }, { title: 'Repeatable', body: 'Same inputs, same answers — audit friendly.' }, { title: 'Export ready', body: 'Results saved as JSON in your project history.' }] },
  { slug: 'for-agency-owners', group: 'stakeholder', eyebrow: 'Solutions · By stakeholder', title: 'For agency owners', lead: 'Protect margin and reputation. See which projects are drifting, what recovery costs, and which commitments are safe to make.', points: [{ title: 'Margin protection', body: 'Value each day of delay with a daily burn rate.' }, { title: 'Safer promises', body: 'Quote dates at P80 instead of best case.' }, { title: 'Portfolio view', body: 'One screen for every active engagement.' }, { title: 'Predictable cost', body: 'Flat monthly plans — no per-seat surprises.' }] },
  { slug: 'for-delivery-leads', group: 'stakeholder', eyebrow: 'Solutions · By stakeholder', title: 'For delivery leads', lead: 'Run the plan with confidence. Find the tasks that really drive the date, and get recovery options when something slips.', points: [{ title: 'Real critical path', body: 'Know what to protect today.' }, { title: 'Recovery options', body: 'Compress with the cheapest days first.' }, { title: 'Clean plans', body: 'Quality checks keep logic honest.' }, { title: 'Faster status', body: 'AI briefing drafts the update for you.' }] },
  { slug: 'for-consultants', group: 'stakeholder', eyebrow: 'Solutions · By stakeholder', title: 'For consultants and freelancers', lead: 'Give clients evidence-based timelines. Show probabilities and trade-offs instead of a single hopeful date.', points: [{ title: 'Credible estimates', body: 'Back every timeline with a simulation.' }, { title: 'Client-safe language', body: 'Ready-to-send status notes.' }, { title: 'Starter pricing', body: 'Plans from $47 a month.' }, { title: 'No setup', body: 'Import a CSV and go.' }] },
  { slug: 'creative-marketing', group: 'type', eyebrow: 'Solutions · By project type', title: 'Creative & marketing agencies', lead: 'Campaign launches, rebrands and content programmes share hard dates and many approvals. Tune the plan around the approvals that slip.', points: [{ title: 'Approval-heavy plans', body: 'Model client review loops with realistic pessimistic estimates.' }, { title: 'Launch-date protection', body: 'See the probability of landing on the day.' }, { title: 'Parallel workstreams', body: 'Design, copy and media in one network.' }, { title: 'Last-minute compression', body: 'Know the cheapest way to claw back days.' }] },
  { slug: 'digital-product', group: 'type', eyebrow: 'Solutions · By project type', title: 'Digital product & software agencies', lead: 'Builds and integrations have long dependency chains. Surface the chain that actually decides the release.', points: [{ title: 'Dependency-first', body: 'Front-end, CMS and QA wired by real dependencies.' }, { title: 'Estimate uncertainty', body: 'Three-point estimates feed the forecast.' }, { title: 'Release confidence', body: 'P80 date for the release plan.' }, { title: 'Scope change what-ifs', body: 'Add tasks and rerun in seconds.' }] },
  { slug: 'professional-services', group: 'type', eyebrow: 'Solutions · By project type', title: 'Consulting & professional services', lead: 'Engagements are won on timeline credibility. Show clients a schedule with quantified risk and recovery options.', points: [{ title: 'Proposal-ready', body: 'Attach a forecast to the statement of work.' }, { title: 'Workstream clarity', body: 'Owners and dependencies visible to all.' }, { title: 'Phase gating', body: 'Milestones modelled as zero-duration tasks.' }, { title: 'Clear reporting', body: 'Weekly health in a single page.' }] },
];

export const IDEAL = [
  { slug: 'website-builds', name: 'Website builds', blurb: 'Design, build and content running in parallel to a launch date.' },
  { slug: 'app-development', name: 'App development', blurb: 'Long dependency chains with uncertain engineering estimates.' },
  { slug: 'campaign-launches', name: 'Campaign launches', blurb: 'Fixed go-live, many approvals, many channels.' },
  { slug: 'brand-refreshes', name: 'Brand refreshes', blurb: 'Research, concepting and roll-out with heavy review loops.' },
  { slug: 'client-onboarding', name: 'Client onboarding', blurb: 'Repeatable sequences that must not slip.' },
  { slug: 'events-and-activations', name: 'Events & activations', blurb: 'Immovable dates and vendor dependencies.' },
  { slug: 'platform-migrations', name: 'Platform migrations', blurb: 'Cut-over windows and rollback risk.' },
  { slug: 'retainer-programmes', name: 'Retainer programmes', blurb: 'Rolling work across many clients and owners.' },
];

export const HOME_FAQ: { group: string; items: { q: string; a: string }[] }[] = [
  { group: 'Benefits of using TimelineTuner', items: [
    { q: 'How does TimelineTuner help with project planning using AI?', a: 'TimelineTuner calculates your critical path, simulates thousands of possible outcomes and explores faster scenarios. An AI model then turns those verified numbers into a plain-English briefing for your team.' },
    { q: 'Why use TimelineTuner instead of a spreadsheet or Gantt tool?', a: 'Spreadsheets hold one plan and one date. TimelineTuner holds the probability of making that date, the tasks that drive it and the cheapest way to recover time when it slips.' },
    { q: 'What outcomes can I expect?', a: 'Results depend on your plans. The engine shows you the days and cost of every compression step it finds, and the date you can commit to at 50%, 80% and 90% confidence — so you can judge the value on your own projects.' },
    { q: 'How does TimelineTuner use AI?', a: 'Three ways: it narrates results as a briefing, flags the biggest risks in plain English and drafts a client-safe status note. All numbers come from the deterministic engine, never from the model.' } ] },
  { group: 'Getting started', items: [
    { q: 'What is TimelineTuner?', a: 'A no-code planning and prediction workspace for agencies. Add tasks and dependencies, then run Analyze, Forecast and Tune to understand risk and options.' },
    { q: 'Can I import an existing plan?', a: 'Yes. Upload a CSV with id, name, duration and predecessors columns. Optional columns include optimistic, pessimistic, min_duration, crash_cost, owner and percent_complete.' },
    { q: 'Do I need to code or configure anything?', a: 'No. Sign up, create a project or load the sample, and run an analysis.' },
    { q: 'Is my data secure?', a: 'Accounts and data are stored in Supabase with row-level security so you can only read your own records, and files live in a private storage bucket. See Trust & Security for details and current limitations.' } ] },
];

export const STORIES = [
  { tag: 'Illustrative scenario: Website build', quote: 'Sample project: an 11-task website build with a 63-day critical path. Tune finds a 42-day option for $20,300 of added spend.', who: 'Built from the in-app sample project', role: 'Illustrative', slug: 'website-build' },
  { tag: 'Illustrative scenario: Campaign launch', quote: 'When approvals dominate the plan, the forecast P80 sits well beyond the baseline. Forecast makes the buffer a number rather than an argument.', who: 'Composite scenario', role: 'Illustrative', slug: 'campaign-launch' },
  { tag: 'Illustrative scenario: Platform migration', quote: 'Parallel critical paths mean crashing one task changes nothing. Tune keeps stepping until the project genuinely gets shorter.', who: 'Composite scenario', role: 'Illustrative', slug: 'platform-migration' },
];

export const PERSONAS = [
  { who: 'Head of Delivery', org: '40-person digital agency (persona)', quote: 'I want to promise a launch date and know the odds of keeping it — not discover the slip in week six.' },
  { who: 'Agency Founder', org: 'Creative studio (persona)', quote: 'Show me what recovering a week actually costs, so I can decide before I call the client.' },
  { who: 'Independent Consultant', org: 'Transformation advisor (persona)', quote: 'Give my client a range with reasoning. A single date from me is a guess.' },
];
